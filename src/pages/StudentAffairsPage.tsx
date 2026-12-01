import React, { useState } from 'react';
import { ShieldCheck, Users, Award, HeartHandshake, BookOpen, BarChart3, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  G7KAIH_PROGRAMS,
  HISTORICAL_ENROLLMENT,
  RAPOR_PENDIDIKAN_2025,
  TWELVE_CULTURES,
} from '../data/initialData';

type StudentTab = 'statistik' | 'organisasi' | 'tatib' | 'bk-alumni';

const EXTRACURRICULARS_KSP = [
  {
    name: 'Pramuka / Pandu Hizbul Wathan (HW)',
    type: 'Ekstrakurikuler Wajib',
    mentor: 'Tim Pembina Kesiswaan & HW',
    target: 'Target 100% keaktifan siswa & minimal 2 prestasi tingkat kota/provinsi.',
    desc: 'Membentuk kedisiplinan, kemandirian lapangan, baris-berbaris (PBB), kepemimpinan regu, dan jiwa sosial pandu Muhammadiyah.',
  },
  {
    name: 'Tahfiz Al-Qur’an',
    type: 'Ekstrakurikuler Pilihan',
    mentor: 'Rabiatul Muhaiminah, S.Pd.',
    target: 'Target penambahan hafalan minimal 1 juz/tahun & ujian tasmi’ rutin.',
    desc: 'Pembinaan tajwid, tahsin tilawah, setoran hafalan Juz 30 & surat pilihan, serta persiapan lomba MTQ pelajar.',
  },
  {
    name: 'Tapak Suci Putera Muhammadiyah',
    type: 'Ekstrakurikuler Pilihan',
    mentor: 'Pelatih Tapak Suci & PJOK',
    target: 'Target kenaikan tingkat sabuk berkala & partisipasi kejuaraan daerah.',
    desc: 'Seni bela diri khas Muhammadiyah yang melatih kebugaran, kepercayaan diri, sportivitas, dan akhlak pesilat Muslim.',
  },
  {
    name: 'Drum Band & Seni Islami',
    type: 'Ekstrakurikuler Pilihan',
    mentor: 'Norjakiah, S.Pd.',
    target: 'Pengembangan harmoni musikal, tampil pada upacara, pawai, dan milad.',
    desc: 'Pelatihan ritme, kekompakan tim drum band, paduan suara Mars Muhammadiyah, serta apresiasi seni budaya Islami.',
  },
  {
    name: 'Paskibra (Pasukan Pengibar Bendera)',
    type: 'Ekstrakurikuler Pilihan',
    mentor: 'Abdul Rahman, S.H.I., M.Pd.',
    target: 'Menyiapkan petugas upacara inti dan kontingen lomba PBB tingkat kota.',
    desc: 'Pembinaan disiplin baris-berbaris, wawasan kebangsaan, ketangkasan formasi, dan jiwa patriotisme pelajar madrasah.',
  },
  {
    name: 'Karya Ilmiah Remaja (KIR/KTI) & UKS',
    type: 'Pembinaan Prestasi & Kesehatan',
    mentor: 'Ali Akbar, M.Pd., Henny Fitriani, S.Pd. & Zahratun Nissa, S.Pd.',
    target: 'Pendampingan Madrasah Riset, OMI/Olympicad, dan edukasi PHBS.',
    desc: 'Mengembangkan nalar riset ilmiah, lomba cerdas cermat, serta perilaku hidup bersih dan sehat di lingkungan madrasah.',
  },
];

const SUPPORTING_PROGRAMS_KSP = [
  { title: 'Matrikulasi Kelas VII', desc: 'Penyesuaian dasar baca tulis Al-Qur’an, literasi, dan numerasi bagi siswa baru.' },
  { title: 'Aplikasi Pembelajaran Digital', desc: 'Pemanfaatan media interaktif dan perangkat digital penunjang Deep Learning.' },
  { title: 'Studi Kolaborasi & Living Laboratory', desc: 'Observasi lingkungan lahan basah Kota Banjarmasin dan kolaborasi lintas sekolah.' },
  { title: 'Layanan BK & Self Development', desc: 'Pengembangan diri, manajemen emosi remaja, dan bimbingan studi lanjut kelas IX.' },
  { title: 'Bimbingan KIR / KTI (Madrasah Riset)', desc: 'Pembinaan penulisan karya ilmiah remaja dan persiapan kompetisi olimpiade.' },
  { title: 'Perkemahan Hizbul Wathan (HW)', desc: 'Pelatihan kemandirian, survival ringan, dan ukhuwah pandu di alam terbuka.' },
  { title: 'Peringatan Hari Besar Nasional (PHBN)', desc: 'Upacara bendera, lomba kebangsaan, dan penguatan wawasan Nusantara.' },
  { title: 'Perkemahan LDKS & Kaderisasi IPM', desc: 'Latihan Dasar Kepemimpinan Siswa bagi pengurus Pimpinan Ranting IPM.' },
];

const SCHOOL_RULES = [
  'Hadir di madrasah sebelum pukul 07.15 WITA dan mengikuti tadarus Al-Qur’an serta doa pagi dengan khidmat.',
  'Mengenakan seragam madrasah yang bersih, rapi, sopan, dan sesuai ketentuan hari belajar (Putih-Biru, Batik Muhammadiyah, Hizbul Wathan, dan Olahraga).',
  'Menjaga adab Islami: menerapkan 5S (Senyum, Salam, Sapa, Sopan, Santun) kepada guru, staf, orang tua, dan sesama teman.',
  'Melaksanakan shalat Dhuha dan shalat Zuhur berjamaah di mushala madrasah secara tertib.',
  'Menggunakan gawai atau perangkat teknologi hanya atas izin guru untuk keperluan pembelajaran.',
  'Menjaga kebersihan ruang kelas, mushala, sanitasi, serta tidak merusak fasilitas madrasah.',
  'Menjauhi segala bentuk perundungan (bullying), kekerasan, rokok, dan perilaku yang bertentangan dengan nilai Islam.',
];

export const StudentAffairsPage: React.FC = () => {
  const { settings, navigate } = useApp();
  const [activeTab, setActiveTab] = useState<StudentTab>('statistik');

  const classRows = [
    {
      kelas: 'Kelas VII',
      rombel: 1,
      boys: settings.classVIIBoys,
      girls: settings.classVIIGirls,
      homeroom: 'Zahratun Nissa, S.Pd.',
    },
    {
      kelas: 'Kelas VIII',
      rombel: 1,
      boys: settings.classVIIIBoys,
      girls: settings.classVIIIGirls,
      homeroom: 'Sri Noviana, S.Pd.',
    },
    {
      kelas: 'Kelas IX',
      rombel: 1,
      boys: settings.classIXBoys,
      girls: settings.classIXGirls,
      homeroom: 'Norjakiah, S.Pd.',
    },
  ];

  const totalBoys = classRows.reduce((s, r) => s + r.boys, 0);
  const totalGirls = classRows.reduce((s, r) => s + r.girls, 0);
  const totalAll = totalBoys + totalGirls;

  const tabs: { id: StudentTab; label: string }[] = [
    { id: 'statistik', label: 'Data Siswa & Rombel' },
    { id: 'organisasi', label: 'IPM & Ekstrakurikuler' },
    { id: 'tatib', label: 'Tata Tertib & Karakter' },
    { id: 'bk-alumni', label: 'BK, Kelulusan & Alumni' },
  ];

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
            Bidang Kesiswaan · Waka Kesiswaan: Muhammad Tazalli, S.Pd.
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            Kesiswaan, IPM & Pembinaan Karakter
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            Informasi rekapitulasi rombongan belajar, tata tertib, Ikatan Pelajar Muhammadiyah (IPM), ekstrakurikuler, layanan BK, kelulusan, dan jejaring alumni Angkatan I–XXI+.
          </p>
        </div>

        {/* Privacy Notice Banner (Clean, unboxed, zero-pill) */}
        <div className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3.5 text-sm">
          <ShieldCheck className="w-5 h-5 text-[#157347] dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-slate-600 dark:text-slate-300">
            <strong className="text-slate-900 dark:text-white">Perlindungan Data Pribadi Siswa:</strong>{' '}
            Halaman publik ini hanya menampilkan rekapitulasi agregat rombongan belajar. Data individual siswa (nama, NISN, dan arsip administrasi) hanya dapat diakses oleh operator dan pimpinan berwenang melalui{' '}
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="text-[#0B4F9E] dark:text-blue-400 font-semibold hover:underline"
            >
              Dashboard Administrator
            </button>
            .
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-800 text-[#0B4F9E] dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab 1: Data Siswa, Rombel & Rapor Pendidikan 2025 */}
        {activeTab === 'statistik' && (
          <div className="space-y-12">
            {/* Ringkasan Rapor Pendidikan 2025 (KSP Bab I) */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400">
                <BarChart3 className="w-4 h-4" />
                <span>Capaian Mutu Rapor Pendidikan 2025 (Dokumen KSP 2026)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {RAPOR_PENDIDIKAN_2025.map((item) => (
                  <div
                    key={item.metric}
                    className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {item.metric}
                    </p>
                    <p className="font-serif text-3xl font-bold text-[#0B4F9E] dark:text-blue-400 tabular-nums">
                      {item.score}
                    </p>
                    <p className="text-xs font-semibold text-[#157347] dark:text-emerald-400">
                      {item.highlight}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Rekapitulasi Kelas &amp; Rombongan Belajar Aktif TP {settings.academicYear}
              </h2>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-4 font-semibold">Tingkat Kelas</th>
                      <th className="py-3.5 px-4 font-semibold">Wali Kelas</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Rombel</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Putra (L)</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Putri (P)</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Jumlah</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {classRows.map((row) => (
                      <tr key={row.kelas}>
                        <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-white">
                          {row.kelas}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                          {row.homeroom}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">{row.rombel}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">{row.boys}</td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">{row.girls}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#0B4F9E] dark:text-blue-400 tabular-nums">
                          {row.boys + row.girls}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 font-semibold">
                      <td className="py-3.5 px-4 text-slate-900 dark:text-white" colSpan={2}>
                        Total Keseluruhan Peserta Didik
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">3</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">{totalBoys}</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">{totalGirls}</td>
                      <td className="py-3.5 px-4 text-right font-mono text-[#0B4F9E] dark:text-blue-400 tabular-nums">
                        {totalAll}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Perkembangan Siswa &amp; Kelulusan 6 Tahun Terakhir (2020/2021 – 2025/2026)
              </h2>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-4 font-semibold">Tahun Pelajaran</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Putra (L)</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Putri (P)</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Total Siswa</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Tamatan / Lulus (L/P)</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Putus Sekolah</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {HISTORICAL_ENROLLMENT.map((h) => (
                      <tr key={h.year}>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                          {h.year}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{h.boys}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{h.girls}</td>
                        <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">{h.total}</td>
                        <td className="py-3 px-4 text-right font-mono text-[#157347] dark:text-emerald-400 font-semibold tabular-nums">
                          {h.graduated} ({h.graduatedBoys}L / {h.graduatedGirls}P)
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{h.dropout}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 font-semibold">
                      <td className="py-3.5 px-4 text-slate-900 dark:text-white" colSpan={4}>
                        Total Lulusan 6 Tahun Terakhir (Kelulusan 100%)
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-[#157347] dark:text-emerald-400 tabular-nums">
                        64 Siswa (27L / 37P)
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">0</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sumber: Dokumen KSP TP 2026/2027 (KMA 1503 Tahun 2025) MTSS Muhammadiyah 2 Banjarmasin. Madrasah memfasilitasi Program Indonesia Pintar (PIP/KIP) bagi peserta didik yang membutuhkan dukungan pembiayaan pendidikan.
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: IPM & Ekstrakurikuler */}
        {activeTab === 'organisasi' && (
          <div className="space-y-12">
            <div className="p-6 sm:p-8 rounded-xl bg-[#0B4F9E] text-white space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E5B84B]">
                <Users className="w-4 h-4" />
                <span>Organisasi Intra Madrasah</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                Pimpinan Ranting Ikatan Pelajar Muhammadiyah (IPM)
              </h2>
              <p className="text-sm sm:text-base text-blue-100 leading-relaxed max-w-3xl">
                IPM merupakan organisasi kesiswaan resmi di seluruh sekolah dan madrasah Muhammadiyah. Di MASAMUDA BAJA, pengurus IPM menjadi motor penggerak kegiatan MATSAMA/FORTASI, pemilihan pengurus OSIM/IPM, kajian pelajar, bakti sosial Jumat Berbagi, dan pelopor budaya tertib madrasah.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Ekstrakurikuler Wajib &amp; Pilihan (KSP 2026)
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Pengembangan bakat, minat, kepemimpinan, dan prestasi siswa terukur sesuai target capaian tahunan KSP.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {EXTRACURRICULARS_KSP.map((ex) => (
                  <div
                    key={ex.name}
                    className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2.5 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[#0B4F9E] dark:text-blue-400">
                        {ex.type} · Pembina: {ex.mentor}
                      </p>
                      <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                        {ex.name}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {ex.desc}
                      </p>
                    </div>
                    <p className="text-xs font-medium text-[#157347] dark:text-emerald-400 pt-3 border-t border-slate-100 dark:border-slate-800">
                      {ex.target}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* 8 Kegiatan Pendukung Kesiswaan & Kurikulum (KSP Hal. 33) */}
            <div className="space-y-4">
              <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Delapan Kegiatan Pendukung Kesiswaan &amp; Kurikulum
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {SUPPORTING_PROGRAMS_KSP.map((prog, idx) => (
                  <div
                    key={prog.title}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
                  >
                    <p className="font-mono text-xs font-semibold text-[#C69214] dark:text-[#E5B84B] tabular-nums">
                      0{idx + 1}
                    </p>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{prog.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {prog.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Tata Tertib, Pembiasaan Kokurikuler & Karakter */}
        {activeTab === 'tatib' && (
          <div className="space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7 space-y-5">
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Pokok-Pokok Tata Tertib Peserta Didik
                </h2>
                <ol className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                  {SCHOOL_RULES.map((rule, i) => (
                    <li key={i} className="py-4 flex items-start gap-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      <span className="font-mono text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 tabular-nums pt-0.5">
                        {String(i + 1).padStart(2, '0')}.
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400">
                    <BookOpen className="w-4 h-4" />
                    <span>Operasionalisasi Pembiasaan Kokurikuler</span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                    Pembinaan Ibadah &amp; Budaya 5S Harian
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#157347] dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Tadarus Al-Qur’an beserta tadabbur terjemahan dan doa pagi sebelum jam pertama.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#157347] dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Pembiasaan Shalat Dhuha dan Shalat Dzuhur berjamaah dilanjutkan kultum bergilir.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#157347] dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Penerapan Budaya 5S (Senyum, Salam, Sapa, Sopan, Santun) dan Madrasah Tanpa Bullying.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#157347] dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>Program Sabtu Hijau (Eco Madrasah 3R) dan aksi sosial Jumat Berbagi.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            {/* G7KAIH & 12 Budaya Madrasah */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-slate-200 dark:border-slate-800">
              <div className="lg:col-span-6 space-y-4">
                <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  7 Kebiasaan Anak Indonesia Hebat (G7KAIH)
                </h3>
                <div className="space-y-2.5">
                  {G7KAIH_PROGRAMS.map((g) => (
                    <div
                      key={g.num}
                      className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-start gap-3 text-sm"
                    >
                      <span className="font-mono text-xs font-semibold text-[#C69214] dark:text-[#E5B84B] tabular-nums pt-0.5">
                        {g.num}.
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{g.habit}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{g.impl}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-4">
                <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  12 Budaya Madrasah MASAMUDA BAJA
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                  {TWELVE_CULTURES.map((culture, idx) => (
                    <div
                      key={culture}
                      className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5"
                    >
                      <span className="font-mono text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 tabular-nums pt-0.5">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span className="text-slate-700 dark:text-slate-200 leading-snug">{culture}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: BK, Kelulusan & Alumni */}
        {activeTab === 'bk-alumni' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <HeartHandshake className="w-6 h-6 text-[#0B4F9E] dark:text-blue-400" />
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                Bimbingan & Konseling (BK)
              </h2>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Koordinator: Hj. Susiana, S.Ag., M.Pd.
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Memberikan layanan konseling pribadi, pendampingan kesulitan belajar, mediasi ramah anak, komunikasi berkala dengan orang tua/wali, serta bimbingan pemilihan sekolah lanjutan.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <Award className="w-6 h-6 text-[#C69214] dark:text-[#E5B84B]" />
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                Informasi Kelulusan
              </h2>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Tingkat Kelulusan 100% · Bebas Putus Sekolah
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Pengumuman kelulusan kelas IX diterbitkan secara resmi setiap akhir tahun pelajaran setelah menyelesaikan seluruh program pembelajaran, Asesmen Madrasah, dan ujian praktik keagamaan.
              </p>
              <button
                type="button"
                onClick={() => navigate('layanan')}
                className="text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline pt-1"
              >
                Cek Layanan Surat Keterangan Kelulusan →
              </button>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <Users className="w-6 h-6 text-[#157347] dark:text-emerald-400" />
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                Jejaring Alumni (Angkatan I – XXI+)
              </h2>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Lulusan Sejak Tahun Pelajaran 2001/2002
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Alumni MTSS Muhammadiyah 2 Banjarmasin telah melanjutkan pendidikan ke berbagai MA, SMA, SMK, pesantren, dan perguruan tinggi di Kalimantan Selatan serta aktif berkontribusi di masyarakat dan persyarikatan.
              </p>
              <button
                type="button"
                onClick={() => navigate('kontak')}
                className="text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline pt-1"
              >
                Daftarkan Pembaruan Data Alumni →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
