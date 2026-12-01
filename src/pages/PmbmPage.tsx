import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileDown,
  MessageCircle,
  Printer,
  Search,
  Upload,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import { OFFICIAL_ASSETS } from '../data/initialData';
import type { PmbmPublicStatus, PmbmStatusValue } from '../types';

type PmbmTab = 'info' | 'daftar' | 'cek-status';

const TRACKS = [
  {
    name: 'Reguler' as const,
    desc: 'Terbuka bagi seluruh lulusan SD/MI sederajat di Kota Banjarmasin dan sekitarnya.',
  },
  {
    name: 'Prestasi' as const,
    desc: 'Bagi calon peserta didik berprestasi di bidang akademik, olahraga, seni, atau keagamaan.',
  },
  {
    name: 'Tahfidz' as const,
    desc: 'Jalur khusus bagi siswa yang memiliki hafalan Al-Qur’an minimal Juz 30 atau surat pilihan.',
  },
  {
    name: 'Afirmasi / KIP' as const,
    desc: 'Mendukung akses pendidikan bermutu bagi pemegang KIP/PKH/KKS dan keluarga kurang mampu.',
  },
];

const STATUS_DISPLAY: Record<PmbmStatusValue, { label: string; tone: string; desc: string }> = {
  pending: {
    label: 'Menunggu Verifikasi Panitia',
    tone: 'text-[#C69214] dark:text-[#E5B84B]',
    desc: 'Data pendaftaran telah diterima. Silakan melengkapi berkas fisik saat verifikasi di sekretariat PMBM.',
  },
  verified: {
    label: 'Berkas Terverifikasi',
    tone: 'text-[#0B4F9E] dark:text-blue-400',
    desc: 'Berkas pendaftaran telah diperiksa panitia dan dinyatakan lengkap. Menunggu pengumuman penetapan.',
  },
  accepted: {
    label: 'Dinyatakan Diterima',
    tone: 'text-[#157347] dark:text-emerald-400',
    desc: 'Selamat! Calon peserta didik dinyatakan diterima di MTSS Muhammadiyah 2 Banjarmasin. Silakan melakukan daftar ulang.',
  },
  rejected: {
    label: 'Belum Memenuhi Ketentuan',
    tone: 'text-red-600 dark:text-red-400',
    desc: 'Silakan menghubungi Panitia PMBM melalui WhatsApp resmi untuk informasi dan konfirmasi lebih lanjut.',
  },
};

function makeInitials(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'Pendaftar';
  return parts.map((p) => `${p[0].toUpperCase()}***`).join(' ');
}

const PMBM_ACADEMIC_YEAR = '2027/2028';

function generateRegCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PMBM-2027-${suffix}`;
}

function parsePmbmTabFromUrl(): PmbmTab {
  if (typeof window === 'undefined') return 'info';
  const tab = new URLSearchParams(window.location.search).get('tab');
  if (tab === 'daftar' || tab === 'cek-status' || tab === 'info') {
    return tab;
  }
  return 'info';
}

export const PmbmPage: React.FC = () => {
  const { settings, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<PmbmTab>(parsePmbmTabFromUrl);

  useEffect(() => {
    const syncTab = () => setActiveTab(parsePmbmTabFromUrl());
    window.addEventListener('popstate', syncTab);
    return () => window.removeEventListener('popstate', syncTab);
  }, []);

  // Form state
  const [fullName, setFullName] = useState('');
  const [nisn, setNisn] = useState('');
  const [birthPlaceDate, setBirthPlaceDate] = useState('');
  const [gender, setGender] = useState<'Laki-laki' | 'Perempuan'>('Laki-laki');
  const [previousSchool, setPreviousSchool] = useState('');
  const [address, setAddress] = useState('');
  const [parentName, setParentName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [track, setTrack] = useState<'Reguler' | 'Prestasi' | 'Tahfidz' | 'Afirmasi / KIP'>('Reguler');
  const [attachedDocs, setAttachedDocs] = useState<string[]>([]);
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    code: string;
    fullName: string;
    nisn: string;
    previousSchool: string;
    track: string;
    academicYear: string;
  } | null>(null);

  // Status check state
  const [lookupCode, setLookupCode] = useState('');
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusResult, setStatusResult] = useState<PmbmPublicStatus | null>(null);
  const [statusNotFound, setStatusNotFound] = useState(false);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const names = Array.from(files)
      .slice(0, 5)
      .map((f) => `${f.name} (${Math.max(1, Math.round(f.size / 1024))} KB)`);
    setAttachedDocs(names);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (honeypot.trim().length > 0) {
      return; // anti-spam trap
    }

    if (
      fullName.trim().length < 2 ||
      nisn.trim().length < 4 ||
      birthPlaceDate.trim().length < 4 ||
      previousSchool.trim().length < 2 ||
      address.trim().length < 5 ||
      parentName.trim().length < 2 ||
      whatsapp.trim().length < 8
    ) {
      setFormError('Mohon lengkapi seluruh kolom wajib dengan data yang benar.');
      return;
    }

    setSubmitting(true);
    const code = generateRegCode();

    try {
      const batch = writeBatch(db);
      const regRef = doc(db, 'pmbmRegistrations', code);
      const statusRef = doc(db, 'pmbmStatus', code);

      const docSummary =
        attachedDocs.length > 0
          ? `Berkas dilampirkan: ${attachedDocs.join(', ')}`.slice(0, 490)
          : 'Berkas persyaratan akan diserahkan saat verifikasi di sekretariat PMBM.';

      batch.set(regRef, {
        registrationCode: code,
        fullName: fullName.trim().slice(0, 150),
        nisn: nisn.trim().slice(0, 20),
        birthPlaceDate: birthPlaceDate.trim().slice(0, 120),
        gender,
        previousSchool: previousSchool.trim().slice(0, 160),
        address: address.trim().slice(0, 400),
        parentName: parentName.trim().slice(0, 150),
        whatsapp: whatsapp.trim().slice(0, 30),
        track,
        documentSummary: docSummary,
        status: 'pending',
        academicYear: PMBM_ACADEMIC_YEAR,
        notes: '',
        createdAt: serverTimestamp(),
      });

      batch.set(statusRef, {
        registrationCode: code,
        applicantInitials: makeInitials(fullName).slice(0, 40),
        track,
        status: 'pending',
        academicYear: PMBM_ACADEMIC_YEAR,
        createdAt: serverTimestamp(),
      });

      await batch.commit();

      setSubmittedReceipt({
        code,
        fullName: fullName.trim(),
        nisn: nisn.trim(),
        previousSchool: previousSchool.trim(),
        track,
        academicYear: PMBM_ACADEMIC_YEAR,
      });
      setLookupCode(code);
      showToast(`Pendaftaran berhasil! Kode registrasi Anda: ${code}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `pmbmRegistrations/${code}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupCode.trim().toUpperCase();
    if (!/^[A-Z0-9-]+$/.test(cleaned)) {
      setStatusNotFound(true);
      setStatusResult(null);
      return;
    }

    setCheckingStatus(true);
    setStatusNotFound(false);
    setStatusResult(null);

    try {
      const snap = await getDoc(doc(db, 'pmbmStatus', cleaned));
      if (snap.exists()) {
        setStatusResult(snap.data() as PmbmPublicStatus);
      } else {
        setStatusNotFound(true);
      }
    } catch (error) {
      console.error('Status check failed:', error);
      setStatusNotFound(true);
    } finally {
      setCheckingStatus(false);
    }
  };

  const activePmbmSchedule =
    settings.pmbmSchedule ===
    'Gelombang I: Januari – April 2026 · Gelombang II: Mei – Juli 2026'
      ? 'Gelombang I: Januari – April 2027 · Gelombang II: Mei – Juli 2027'
      : settings.pmbmSchedule;

  const waLink = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    `Assalamu'alaikum Panitia PMBM MTSS Muhammadiyah 2 Banjarmasin, saya ingin menanyakan informasi pendaftaran murid baru TP ${PMBM_ACADEMIC_YEAR}.`
  )}`;

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Hero Banner */}
        <section className="p-8 sm:p-12 rounded-2xl bg-[#0B4F9E] text-white space-y-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#E5B84B]">
              Penerimaan Murid Baru Madrasah · Tahun Pelajaran {PMBM_ACADEMIC_YEAR}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">
              PMBM MTSS Muhammadiyah 2 Banjarmasin
            </h1>
            <p className="text-base text-blue-100 leading-relaxed">
              {settings.pmbmOpen
                ? `Pendaftaran sedang dibuka (${activePmbmSchedule}). Wujudkan generasi yang unggul dalam prestasi, santun dalam akhlak, maju dalam teknologi, dan kokoh dalam iman.`
                : 'Pendaftaran gelombang saat ini telah ditutup. Silakan hubungi panitia untuk informasi gelombang berikutnya.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 no-print">
            <button
              type="button"
              onClick={() => setActiveTab('daftar')}
              className="px-5 py-2.5 text-sm font-semibold text-slate-950 bg-[#E5B84B] hover:bg-[#D4A432] rounded-lg transition-colors whitespace-nowrap"
            >
              Daftar Sekarang
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('cek-status')}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-white/15 hover:bg-white/25 rounded-lg transition-colors whitespace-nowrap"
            >
              Cek Status Pendaftaran
            </button>
            <a
              href={waLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Hubungi Panitia</span>
            </a>
            <a
              href={OFFICIAL_ASSETS.pdfProfil}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" />
              <span>Download Formulir</span>
            </a>
          </div>
        </section>

        {/* Submenu Navigation */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg w-fit no-print">
          {[
            { id: 'info' as const, label: 'Informasi & Jalur PMBM' },
            { id: 'daftar' as const, label: 'Formulir Pendaftaran Online' },
            { id: 'cek-status' as const, label: 'Cek Status Pendaftaran' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-800 text-[#0B4F9E] dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Informasi PMBM */}
        {activeTab === 'info' && (
          <div className="space-y-12">
            {/* Jalur Pendaftaran */}
            <section className="space-y-6">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Empat Jalur Penerimaan Murid Baru
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {TRACKS.map((tr, i) => (
                  <div
                    key={tr.name}
                    className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5"
                  >
                    <p className="font-mono text-xs font-semibold text-[#C69214] dark:text-[#E5B84B]">
                      0{i + 1}. Jalur {tr.name}
                    </p>
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                      {tr.name}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {tr.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Persyaratan & Jadwal */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 p-6 sm:p-8 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Persyaratan Pendaftaran
                </h2>
                <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
                  {[
                    'Lulusan SD/MI atau sederajat serta berusia paling tinggi 15 tahun pada 1 Juli 2027.',
                    'Mengisi formulir pendaftaran daring di website ini atau formulir cetak di sekretariat madrasah.',
                    'Fotokopi Ijazah / Surat Keterangan Lulus (SKL) SD/MI yang dilegalisir (2 lembar).',
                    'Fotokopi Kartu Keluarga (KK) dan Akta Kelahiran (masing-masing 2 lembar).',
                    'Fotokopi Nomor Induk Siswa Nasional (NISN) / cetak tangkapan layar NISN aktif.',
                    'Pas foto terbaru berlatar belakang merah ukuran 3×4 (4 lembar).',
                    'Fotokopi KIP/PKH/KKS atau piagam prestasi/tahfidz (bagi pendaftar jalur Afirmasi/Prestasi/Tahfidz).',
                  ].map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#157347] dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                    <Clock className="w-4 h-4" />
                    <span>Jadwal & Biaya Pendidikan</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong>Jadwal Pendaftaran:</strong> {settings.pmbmSchedule}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong>Biaya Pendaftaran:</strong> Gratis (tanpa biaya formulir). Madrasah juga mendukung akses bantuan Program Indonesia Pintar (PIP/KIP) bagi peserta didik yang memenuhi syarat.
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    <strong>Sekretariat:</strong> {settings.address} (Senin – Sabtu, 08.00 – 13.00 WITA).
                  </p>
                </div>

                <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                    Keunggulan Belajar di MASAMUDA BAJA
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Akreditasi B · Guru berkualifikasi S1 & S2 · Kurikulum Merdeka & Pendidikan Kemuhammadiyahan · Program Tahfidz Al-Qur’an & Pembiasaan Ibadah · Pembinaan IPM & Hizbul Wathan.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Formulir Pendaftaran Online */}
        {activeTab === 'daftar' && (
          <div className="max-w-3xl">
            {submittedReceipt ? (
              <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6">
                <div className="flex items-center gap-3 text-[#157347] dark:text-emerald-400">
                  <CheckCircle2 className="w-7 h-7 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-widest">
                      Bukti Pendaftaran Daring PMBM
                    </p>
                    <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                      Pendaftaran Berhasil Direkam
                    </h2>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center">
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest">
                    Kode Registrasi Pendaftaran Anda
                  </p>
                  <p className="font-mono text-3xl font-bold text-[#0B4F9E] dark:text-blue-400 mt-1 tracking-wider">
                    {submittedReceipt.code}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                    Simpan kode ini untuk mengecek status seleksi pada menu Cek Status Pendaftaran.
                  </p>
                </div>

                <dl className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Nama Calon Peserta Didik</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">{submittedReceipt.fullName}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">NISN</dt>
                    <dd className="font-mono font-semibold text-slate-900 dark:text-white">{submittedReceipt.nisn}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Asal Sekolah</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">{submittedReceipt.previousSchool}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Jalur Pendaftaran</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white">{submittedReceipt.track}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between gap-4">
                    <dt className="text-slate-500">Tahun Pelajaran</dt>
                    <dd className="font-mono font-semibold text-slate-900 dark:text-white">{submittedReceipt.academicYear}</dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-3 pt-2 no-print">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Cetak Bukti Pendaftaran</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('cek-status')}
                    className="px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg"
                  >
                    Cek Status Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedReceipt(null);
                      setFullName('');
                      setNisn('');
                      setBirthPlaceDate('');
                      setPreviousSchool('');
                      setAddress('');
                      setParentName('');
                      setWhatsapp('');
                      setAttachedDocs([]);
                    }}
                    className="px-4 py-2.5 text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    Daftarkan Siswa Lain
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-6"
              >
                <div className="space-y-1.5 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                    Formulir Pendaftaran Online PMBM {PMBM_ACADEMIC_YEAR}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Data pendaftar masuk langsung ke database panitia dan dilindungi kebijakan privasi madrasah.
                  </p>
                </div>

                {/* Anti-spam honeypot */}
                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                {formError && (
                  <div className="p-4 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300">
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Nama Lengkap Calon Peserta Didik *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={150}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Sesuai Akta Kelahiran / Ijazah SD/MI"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      NISN (Nomor Induk Siswa Nasional) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={20}
                      value={nisn}
                      onChange={(e) => setNisn(e.target.value)}
                      placeholder="Contoh: 0134567890"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Jenis Kelamin *
                    </label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as 'Laki-laki' | 'Perempuan')}
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Tempat & Tanggal Lahir *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={birthPlaceDate}
                      onChange={(e) => setBirthPlaceDate(e.target.value)}
                      placeholder="Banjarmasin, 12 Mei 2014"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Asal Sekolah (SD / MI) *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={previousSchool}
                      onChange={(e) => setPreviousSchool(e.target.value)}
                      placeholder="Contoh: SD Muhammadiyah / SDN Kelayan Timur"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Alamat Tempat Tinggal Lengkap *
                    </label>
                    <textarea
                      required
                      rows={2}
                      maxLength={400}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Jalan, Gang, RT/RW, Kelurahan, Kecamatan, Kota Banjarmasin"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Nama Orang Tua / Wali *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={150}
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="Nama lengkap Ayah / Ibu / Wali"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Nomor WhatsApp Aktif *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={30}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="Contoh: 0812xxxxxxxx"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Jalur Pendaftaran *
                    </label>
                    <select
                      value={track}
                      onChange={(e) =>
                        setTrack(
                          e.target.value as 'Reguler' | 'Prestasi' | 'Tahfidz' | 'Afirmasi / KIP'
                        )
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    >
                      <option value="Reguler">Jalur Reguler</option>
                      <option value="Prestasi">Jalur Prestasi</option>
                      <option value="Tahfidz">Jalur Tahfidz Al-Qur’an</option>
                      <option value="Afirmasi / KIP">Jalur Afirmasi / PIP-KIP</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Unggah Dokumen Persyaratan (KK / Akta / SKL / Piagam — Opsional saat Daftar Awal)
                    </label>
                    <label className="flex items-center justify-center gap-2.5 px-4 py-4 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer hover:border-[#0B4F9E] text-sm text-slate-600 dark:text-slate-400">
                      <Upload className="w-4 h-4 text-[#0B4F9E] dark:text-blue-400" />
                      <span>
                        {attachedDocs.length > 0
                          ? `${attachedDocs.length} berkas dipilih`
                          : 'Pilih file PDF atau gambar (maks. 5 berkas)'}
                      </span>
                      <input
                        type="file"
                        multiple
                        accept=".pdf,image/*"
                        onChange={handleFilePick}
                        className="hidden"
                      />
                    </label>
                    {attachedDocs.length > 0 && (
                      <p className="text-xs text-slate-500 mt-1.5">{attachedDocs.join(' · ')}</p>
                    )}
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#157347] shrink-0" />
                    <span>Data pribadi Anda hanya dapat dilihat oleh Panitia PMBM resmi.</span>
                  </p>
                  <button
                    type="submit"
                    disabled={submitting || !settings.pmbmOpen}
                    className="px-6 py-3 text-sm font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {submitting ? 'Mengirim Pendaftaran...' : 'Kirim Pendaftaran PMBM'}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: Cek Status Pendaftaran */}
        {activeTab === 'cek-status' && (
          <div className="max-w-2xl space-y-6">
            <form
              onSubmit={handleCheckStatus}
              className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5"
            >
              <div>
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Cek Status Pendaftaran PMBM
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Masukkan Kode Registrasi yang Anda peroleh setelah mendaftar (contoh: <span className="font-mono">PMBM-2027-XXXXXX</span>).
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={lookupCode}
                    onChange={(e) => setLookupCode(e.target.value.toUpperCase())}
                    placeholder="PMBM-2027-XXXXXX"
                    className="w-full pl-10 pr-4 py-2.5 text-sm font-mono uppercase bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={checkingStatus}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg whitespace-nowrap"
                >
                  {checkingStatus ? 'Memeriksa...' : 'Periksa Status'}
                </button>
              </div>
            </form>

            {statusResult && (
              <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-4">
                <p className="text-xs font-mono text-slate-500">
                  Kode: {statusResult.registrationCode} · TP {statusResult.academicYear}
                </p>
                <h3 className={`font-serif text-2xl font-bold ${STATUS_DISPLAY[statusResult.status].tone}`}>
                  {STATUS_DISPLAY[statusResult.status].label}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {STATUS_DISPLAY[statusResult.status].desc}
                </p>
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
                  <span>Inisial Pendaftar: <strong className="text-slate-800 dark:text-slate-200">{statusResult.applicantInitials}</strong></span>
                  <span>Jalur: <strong className="text-slate-800 dark:text-slate-200">{statusResult.track}</strong></span>
                </div>
              </div>
            )}

            {statusNotFound && (
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm text-slate-600 dark:text-slate-300">
                Kode registrasi <strong className="font-mono">{lookupCode}</strong> tidak ditemukan. Pastikan huruf dan angka sudah sesuai dengan bukti pendaftaran Anda atau hubungi Panitia PMBM.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
