import React, { useState } from 'react';
import { FileDown, Send, ExternalLink, CheckCircle2, FileText } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useApp } from '../context/AppContext';
import { OFFICIAL_ASSETS } from '../data/initialData';

const DIGITAL_SERVICES_CATALOG = [
  { num: '01', title: 'Formulir Pendaftaran Online PMBM 2027/2028', desc: 'Isi formulir pendaftaran murid baru secara daring langsung melalui portal resmi madrasah.', url: '/?page=pmbm&tab=daftar', type: 'Form' },
  { num: '02', title: 'Permohonan Surat Keterangan', desc: 'Surat keterangan aktif belajar, kelakuan baik, dan surat pindah siswa.', url: '#pengaduan', type: 'Layanan' },
  { num: '03', title: 'Download Kalender Pendidikan 2026/2027', desc: 'Acuan resmi hari efektif, libur, TKA, ASAS, AM, dan ASAT (SK Dirjen Pendis No. 4860/2026).', url: OFFICIAL_ASSETS.pdfKsp, type: 'PDF' },
  { num: '04', title: 'Download Dokumen KSP 2026 (KMA 1503/2025)', desc: 'Kurikulum Satuan Pendidikan lengkap: struktur 37 JP/pekan, Panca Cinta, G7KAIH, & jadwal.', url: OFFICIAL_ASSETS.pdfKsp, type: 'PDF' },
  { num: '05', title: 'Download Pedoman & Jadwal Asesmen', desc: 'Formula nilai rapor 65/35, KKTP 75, jadwal TKA, ASAS, ASAT, dan Asesmen Madrasah.', url: OFFICIAL_ASSETS.pdfKsp, type: 'PDF' },
  { num: '06', title: 'Download Tata Tertib & Visi-Misi Madrasah', desc: 'Pedoman kedisiplinan, 9 nilai dasar, 12 budaya madrasah, dan karakter MASAMUDA BAJA.', url: OFFICIAL_ASSETS.pdfVisiMisi, type: 'PDF' },
  { num: '07', title: 'Download Panduan Pembelajaran Mendalam', desc: 'Kerangka Deep Learning, proyek kokurikuler blok Jumat, dan literasi-numerasi.', url: OFFICIAL_ASSETS.pdfKsp, type: 'PDF' },
  { num: '08', title: 'Download Daftar Pendidik & Tendik Resmi', desc: 'Direktori resmi GTY dan GTTY MTSS Muhammadiyah 2 Banjarmasin TP 2026/2027.', url: OFFICIAL_ASSETS.pdfGuru, type: 'PDF' },
  { num: '09', title: 'Informasi Kelulusan Kelas IX', desc: 'Akses informasi resmi kelulusan dan pengambilan SKL/Ijazah.', url: '#pengaduan', type: 'Layanan' },
  { num: '10', title: 'Layanan Pengaduan & Aspirasi', desc: 'Sampaikan masukan, pengaduan, atau usulan peningkatan mutu madrasah.', url: '#pengaduan', type: 'Formulir' },
];

export const DigitalServicesPage: React.FC = () => {
  const { documents, showToast } = useApp();
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentDone, setSentDone] = useState(false);

  const handleSubmitAspiration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (senderName.trim().length < 2 || senderEmail.trim().length < 4 || message.trim().length < 5) {
      return;
    }
    setSending(true);
    const id = `asp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    try {
      await setDoc(doc(db, 'contactMessages', id), {
        senderName: senderName.trim().slice(0, 120),
        senderEmail: senderEmail.trim().slice(0, 150),
        senderPhone: senderPhone.trim().slice(0, 30),
        category: 'Pengaduan & Aspirasi',
        subject: (subject.trim() || 'Layanan Pengaduan & Aspirasi').slice(0, 180),
        message: message.trim().slice(0, 3000),
        status: 'unread',
        createdAt: serverTimestamp(),
      });
      setSentDone(true);
      setSenderName('');
      setSenderEmail('');
      setSenderPhone('');
      setSubject('');
      setMessage('');
      showToast('Aspirasi/pengaduan Anda telah diterima oleh Tata Usaha Madrasah.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
            Transformasi Pelayanan Madrasah
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            Layanan Digital & Pusat Unduhan
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            Akses cepat dokumen resmi madrasah, formulir, kalender pendidikan, bahan ajar, informasi kelulusan, serta layanan pengaduan dan aspirasi masyarakat.
          </p>
        </div>

        {/* 10 Layanan Digital Grid */}
        <section className="space-y-6">
          <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
            Sepuluh Layanan Digital Madrasah
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DIGITAL_SERVICES_CATALOG.map((svc) => (
              <div
                key={svc.num}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-mono text-xs font-semibold text-[#C69214] dark:text-[#E5B84B] tabular-nums">
                    {svc.num}. · {svc.type}
                  </p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {svc.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {svc.desc}
                  </p>
                </div>
                {svc.url.startsWith('#') ? (
                  <a
                    href={svc.url}
                    className="px-3.5 py-2 text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 border border-[#0B4F9E]/40 rounded-lg whitespace-nowrap shrink-0 hover:bg-[#EDF4FC] dark:hover:bg-blue-950/50"
                  >
                    Ajukan
                  </a>
                ) : (
                  <a
                    href={svc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg whitespace-nowrap shrink-0"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Unduh</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Arsip Dokumen Publik dari CMS */}
        <section className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Repositori Dokumen Resmi (PDF)
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Dokumen terverifikasi yang dikelola langsung oleh Tata Usaha & Operator Madrasah.
              </p>
            </div>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {documents.map((item) => (
              <div
                key={item.id}
                className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5">
                  <FileText className="w-5 h-5 text-[#0B4F9E] dark:text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.category} · {item.fileType} · TP {item.academicYear}
                    </p>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {item.description}
                    </p>
                  </div>
                </div>
                <a
                  href={item.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-[#0B4F9E] rounded-lg whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <span>Buka Dokumen</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Formulir Pengaduan, Permohonan Surat & Aspirasi */}
        <section id="pengaduan" className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-4">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400">
              Layanan Pengaduan, Surat Keterangan & Aspirasi
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Sampaikan Permohonan atau Masukan Anda
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Orang tua, siswa, alumni, dan masyarakat dapat mengajukan permohonan surat keterangan, pengecekan legalisir/kelulusan, maupun menyampaikan pengaduan dan aspirasi langsung kepada pimpinan madrasah.
            </p>
            <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <p className="font-semibold text-slate-900 dark:text-white">
                Dukungan Ekosistem Google Workspace
              </p>
              <p>
                Operator madrasah dapat menautkan dokumen Google Drive, kuesioner Google Forms, dan rekap Google Sheets langsung melalui modul Dokumen di Dashboard CMS.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {sentDone ? (
              <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-3">
                <CheckCircle2 className="w-7 h-7 text-[#157347] dark:text-emerald-400" />
                <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  Pengaduan / Permohonan Terkirim
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Terima kasih. Pesan Anda telah masuk ke kotak masuk resmi administrator madrasah dan akan ditindaklanjuti pada hari kerja.
                </p>
                <button
                  type="button"
                  onClick={() => setSentDone(false)}
                  className="text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline pt-1"
                >
                  Kirim Permohonan Lain
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitAspiration}
                className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Nama Anda"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={150}
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      No. WhatsApp (Opsional)
                    </label>
                    <input
                      type="tel"
                      maxLength={30}
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Perihal Layanan *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={180}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Misal: Permohonan Surat Keterangan Aktif"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Uraian Pengaduan / Permohonan / Aspirasi *
                  </label>
                  <textarea
                    required
                    rows={4}
                    maxLength={3000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tuliskan detail permohonan atau aspirasi Anda secara jelas..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] disabled:opacity-50 rounded-lg"
                >
                  <Send className="w-4 h-4" />
                  <span>{sending ? 'Mengirim...' : 'Kirim ke Tata Usaha Madrasah'}</span>
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
