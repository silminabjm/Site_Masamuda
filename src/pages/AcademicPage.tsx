import React, { useState } from 'react';
import { Calendar, BookOpen, Clock, FileDown, CheckCircle2, Heart, Layers, Calculator } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  G7KAIH_PROGRAMS,
  KALENDER_PENDIDIKAN_2026_2027,
  KSP_CURRICULUM_KMA_1503,
  OFFICIAL_ASSETS,
  PANCA_CINTA_PROGRAMS,
} from '../data/initialData';

type AcademicTab = 'kurikulum' | 'kelas-7' | 'kelas-8' | 'kelas-9' | 'asesmen' | 'kalender';

const CLASS_DATA: Record<
  'kelas-7' | 'kelas-8' | 'kelas-9',
  {
    grade: string;
    homeroom: string;
    focus: string;
    schedule: { day: string; slots: string[] }[];
    programs: string[];
  }
> = {
  'kelas-7': {
    grade: 'Kelas VII (Fase D – Tahun Pertama)',
    homeroom: 'Zahratun Nissa, S.Pd.',
    focus:
      'Adaptasi budaya belajar madrasah, penguatan dasar tahsin Al-Qur’an & ibadah harian, literasi-numerasi dasar, serta pengenalan Informatika.',
    schedule: [
      { day: 'Senin', slots: ['Upacara / Tadarus', 'Matematika', 'Bahasa Indonesia', 'Al-Qur’an Hadis', 'Kemuhammadiyahan'] },
      { day: 'Selasa', slots: ['Tadarus & Dhuha', 'IPA', 'Bahasa Inggris', 'Akidah Akhlak', 'Seni Budaya'] },
      { day: 'Rabu', slots: ['Tadarus & Dhuha', 'IPS', 'Bahasa Arab', 'Prakarya / Informatika', 'Fikih'] },
      { day: 'Kamis', slots: ['Tadarus & Dhuha', 'Matematika', 'Bahasa Indonesia', 'Pendidikan Pancasila', 'SKI'] },
      { day: 'Jumat', slots: ['Kajian Pagi & Tahfidz', 'PJOK', 'Muatan Lokal & Bimbingan Literasi'] },
      { day: 'Sabtu', slots: ['IPA', 'Bahasa Inggris', 'Ekstrakurikuler Hizbul Wathan & IPM'] },
    ],
    programs: [
      'FORTASI / MATAMUDA pengenalan madrasah dan pembiasaan akhlak.',
      'Pemetaan kemampuan membaca Al-Qur’an (Tahsin) dan target awal Juz 30.',
      'Asesmen diagnostik literasi dan numerasi awal Fase D.',
    ],
  },
  'kelas-8': {
    grade: 'Kelas VIII (Fase D – Tahun Kedua)',
    homeroom: 'Sri Noviana, S.Pd.',
    focus:
      'Pendalaman proyek P5-PPRA (Profil Pelajar Pancasila & Rahmatan lil ‘Alamin), kepemimpinan pelajar melalui IPM, dan kesiapan ANBK.',
    schedule: [
      { day: 'Senin', slots: ['Upacara / Tadarus', 'Bahasa Indonesia', 'IPA', 'Fikih', 'Bahasa Arab'] },
      { day: 'Selasa', slots: ['Tadarus & Dhuha', 'Matematika', 'IPS', 'Prakarya / Informatika', 'Kemuhammadiyahan'] },
      { day: 'Rabu', slots: ['Tadarus & Dhuha', 'Bahasa Inggris', 'Al-Qur’an Hadis', 'Pendidikan Pancasila', 'Seni Budaya'] },
      { day: 'Kamis', slots: ['Tadarus & Dhuha', 'IPA', 'Matematika', 'Akidah Akhlak', 'SKI'] },
      { day: 'Jumat', slots: ['Kajian Pagi & Tahfidz', 'PJOK', 'Penguatan Literasi & Numerasi ANBK'] },
      { day: 'Sabtu', slots: ['Bahasa Indonesia', 'IPS', 'Pembinaan Kepanduan & Ekstrakurikuler'] },
    ],
    programs: [
      'Persiapan dan simulasi Asesmen Nasional Berbasis Komputer (ANBK).',
      'Pengembangan proyek kolaboratif P5-PPRA bertema kewirausahaan & lingkungan.',
      'Kaderisasi pengurus Pimpinan Ranting Ikatan Pelajar Muhammadiyah (IPM).',
    ],
  },
  'kelas-9': {
    grade: 'Kelas IX (Fase D – Tahun Akhir & Persiapan Kelulusan)',
    homeroom: 'Norjakiah, S.Pd.',
    focus:
      'Pemantapan kompetensi lulusan, sukses Asesmen Madrasah (AM), ujian praktik ibadah/tahfidz, serta bimbingan studi lanjut ke MA/SMA/SMK.',
    schedule: [
      { day: 'Senin', slots: ['Upacara / Tadarus', 'Matematika', 'Bahasa Inggris', 'Pendidikan Pancasila', 'Akidah Akhlak'] },
      { day: 'Selasa', slots: ['Tadarus & Dhuha', 'Bahasa Indonesia', 'IPA', 'Bahasa Arab', 'Fikih'] },
      { day: 'Rabu', slots: ['Tadarus & Dhuha', 'IPS', 'Matematika', 'Al-Qur’an Hadis', 'Prakarya / Informatika'] },
      { day: 'Kamis', slots: ['Tadarus & Dhuha', 'IPA', 'Bahasa Indonesia', 'Kemuhammadiyahan', 'SKI'] },
      { day: 'Jumat', slots: ['Kajian Pagi & Setoran Tahfidz', 'PJOK', 'Klinik Pengayaan Asesmen Madrasah'] },
      { day: 'Sabtu', slots: ['Bahasa Inggris', 'Seni Budaya', 'Ujian Praktik & Bimbingan Karier Studi Lanjut'] },
    ],
    programs: [
      'Program pengayaan intensif mata pelajaran Asesmen Madrasah (AM).',
      'Ujian praktik ibadah (wudhu, shalat, penyelenggaraan jenazah, tahfidz Juz 30).',
      'Layanan Bimbingan Konseling (BK) perencanaan studi lanjut ke MA/SMA/SMK.',
    ],
  },
};

export const AcademicPage: React.FC = () => {
  const { agenda, settings, navigate } = useApp();
  const [activeTab, setActiveTab] = useState<AcademicTab>('kurikulum');

  const tabs: { id: AcademicTab; label: string }[] = [
    { id: 'kurikulum', label: 'Kurikulum & Mapel' },
    { id: 'kelas-7', label: 'Kelas VII' },
    { id: 'kelas-8', label: 'Kelas VIII' },
    { id: 'kelas-9', label: 'Kelas IX' },
    { id: 'asesmen', label: 'Asesmen & Program' },
    { id: 'kalender', label: 'Kalender Pendidikan' },
  ];

  const isClassTab = activeTab === 'kelas-7' || activeTab === 'kelas-8' || activeTab === 'kelas-9';

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
              Bidang Akademik &amp; Kurikulum · KMA 1503 Tahun 2025 · TP {settings.academicYear}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
              Akademik &amp; Kurikulum Satuan Pendidikan (KSP 2026)
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Struktur pembelajaran terpadu KMA 1503 Tahun 2025 &amp; BSKAP No. 046 Tahun 2025, Kurikulum Berbasis Cinta (Panca Cinta), Pembelajaran Mendalam (Deep Learning), G7KAIH, standar asesmen, dan Kalender Pendidikan TP 2026/2027.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start md:self-end">
            <a
              href={OFFICIAL_ASSETS.pdfKsp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" />
              <span>Unduh Dokumen KSP 2026 (PDF)</span>
            </a>
            <button
              type="button"
              onClick={() => navigate('layanan')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 border border-[#0B4F9E] dark:border-blue-400 hover:bg-[#EDF4FC] dark:hover:bg-blue-950/40 rounded-lg whitespace-nowrap"
            >
              <span>Layanan Digital</span>
            </button>
          </div>
        </div>

        {/* Submenu Tabs (including dedicated Kelas VII, VIII, IX) */}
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

        {/* Tab: Kurikulum KMA 1503 Th. 2025, KBC Panca Cinta, G7KAIH & Deep Learning */}
        {activeTab === 'kurikulum' && (
          <div className="space-y-12">
            {/* 3 Pilar Landasan Kurikulum */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                  Landasan Regulasi
                </p>
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white mt-2">
                  KMA No. 1503 Th. 2025 &amp; BSKAP No. 046 Th. 2025
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  Perubahan atas KMA 450 Tahun 2024 dengan durasi <strong>35 menit/JP</strong> dan beban belajar reguler <strong>37 JP/pekan</strong> (35 JP Intrakurikuler + 2 JP Kokurikuler = <strong>1.308 JP/tahun</strong>) ditambah ciri khusus Kemuhammadiyahan &amp; Tahfidz.
                </p>
              </div>
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400">
                  Kurikulum Berbasis Cinta (KBC)
                </p>
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white mt-2">
                  Panca Cinta &amp; 7 Kebiasaan Anak Indonesia Hebat
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  Mengintegrasikan 5 pilar Panca Cinta (Cinta Allah &amp; Rasul, Ilmu, Lingkungan, Diri, serta Sesama &amp; Bangsa) dengan Gerakan 7 Kebiasaan Anak Indonesia Hebat (G7KAIH).
                </p>
              </div>
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#C69214] dark:text-[#E5B84B]">
                  Pembelajaran Mendalam
                </p>
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white mt-2">
                  Deep Learning · 8 Dimensi Profil Lulusan
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  Menerapkan prinsip <em>Mindful</em> (berkesadaran), <em>Meaningful</em> (bermakna), dan <em>Joyful</em> (menggembirakan) untuk melatih kompetensi 6C di ruang kelas.
                </p>
              </div>
            </div>

            {/* Tabel Struktur Kurikulum KMA 1503 Th. 2025 */}
            <div className="space-y-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Struktur Kurikulum Resmi KMA 1503 Tahun 2025 (Kelas VII, VIII &amp; IX)
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Durasi 35 menit per JP · Alokasi 37 JP/pekan (1.308 JP/tahun) di luar muatan khusus Kemuhammadiyahan &amp; Tahfidz Al-Qur’an.
                </p>
              </div>

              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-4 font-semibold w-12">No</th>
                      <th className="py-3.5 px-4 font-semibold">Mata Pelajaran</th>
                      <th className="py-3.5 px-4 font-semibold">Guru Pengampu</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Intra / Pekan</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Koku / Pekan</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Total / Pekan</th>
                      <th className="py-3.5 px-4 font-semibold text-right">JP / Tahun</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {KSP_CURRICULUM_KMA_1503.map((sub, idx) => (
                      <tr
                        key={sub.name}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono text-xs text-slate-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-semibold text-slate-900 dark:text-white">{sub.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{sub.group}</p>
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                          {sub.teacher}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">{sub.intraWeek} JP</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {sub.kokuWeek > 0 ? `${sub.kokuWeek} JP` : '—'}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-[#0B4F9E] dark:text-blue-400 tabular-nums">
                          {sub.totalWeek} JP
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                          {sub.yearTotal} JP
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 font-semibold">
                      <td className="py-3.5 px-4 text-slate-900 dark:text-white" colSpan={3}>
                        Total Beban Belajar Wajib KMA 1503/2025 (+ Muatan Khusus Kemuhammadiyahan &amp; Tahfidz)
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">35 JP</td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums">2 JP</td>
                      <td className="py-3.5 px-4 text-right font-mono text-[#0B4F9E] dark:text-blue-400 tabular-nums">
                        37 JP
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono text-[#0B4F9E] dark:text-blue-400 tabular-nums">
                        1.308 JP
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Kurikulum Berbasis Cinta (Panca Cinta) */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400">
                <Heart className="w-4 h-4" />
                <span>Kurikulum Berbasis Cinta (KBC) · Panca Cinta</span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Implementasi Lima Pilar Panca Cinta di MASAMUDA BAJA
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {PANCA_CINTA_PROGRAMS.map((item) => (
                  <div
                    key={item.pillar}
                    className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                  >
                    <p className="text-xs font-semibold text-[#157347] dark:text-emerald-400">
                      {item.pillar}
                    </p>
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                      {item.program}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* G7KAIH & Kokurikuler Sistem Blok Hari Jumat */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Gerakan 7 Kebiasaan Anak Indonesia Hebat (G7KAIH)
                </h2>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                  {G7KAIH_PROGRAMS.map((g) => (
                    <div key={g.num} className="py-3.5 flex items-start gap-4 text-sm">
                      <span className="font-mono text-xs font-semibold text-[#C69214] dark:text-[#E5B84B] tabular-nums pt-0.5">
                        {g.num}.
                      </span>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{g.habit}</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-0.5">{g.impl}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                    <Layers className="w-4 h-4" />
                    <span>Kokurikuler Sistem Blok Hari Jumat</span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                    Proyek Bulanan Kelas VII–VIII &amp; Bimbel TKA Kelas IX
                  </h3>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <li><strong>Juli:</strong> Pengenalan Lingkungan &amp; Adaptasi Madrasah</li>
                    <li><strong>Agustus:</strong> Aku Pelajar Disiplin &amp; Cinta Tanah Air</li>
                    <li><strong>September:</strong> Lingkungan Bersih, Sehat &amp; Konservasi</li>
                    <li><strong>Oktober:</strong> Makanan Sehat, Bergizi &amp; Halal</li>
                    <li><strong>November:</strong> Budaya, Kearifan Lokal &amp; Keragaman</li>
                    <li><strong>Desember:</strong> Gelar Karya &amp; Refleksi Semester</li>
                  </ul>
                  <p className="text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800 leading-relaxed">
                    <strong>Khusus Kelas IX (Semester Ganjil):</strong> Difokuskan pada Bimbingan Belajar terstruktur persiapan <strong>Tes Kemampuan Akademik (TKA)</strong>.
                  </p>
                </div>

                <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                    Kerangka Pembelajaran Mendalam (Deep Learning)
                  </h3>
                  <p>
                    <strong>3 Pengalaman Belajar:</strong> Memahami, Mengaplikasi, dan Merefleksi (selaras Taksonomi Bloom &amp; SOLO).
                  </p>
                  <p>
                    <strong>5 Model Utama:</strong> Problem-Based Learning (PBL), Project-Based Learning (PjBL), Cooperative, Discovery, dan Inquiry Learning.
                  </p>
                  <p>
                    <strong>Keterampilan 6C:</strong> <em>Communication, Collaboration, Critical Thinking, Creativity, Computational Thinking,</em> dan <em>Compassion</em>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs: Kelas VII, VIII, IX */}
        {isClassTab && (
          <div className="space-y-8">
            <div className="p-6 sm:p-8 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                  Submenu Rombongan Belajar
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  {CLASS_DATA[activeTab].grade}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {CLASS_DATA[activeTab].focus}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shrink-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">Wali Kelas Resmi</p>
                <p className="font-serif text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                  {CLASS_DATA[activeTab].homeroom}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-4">
                <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#0B4F9E] dark:text-blue-400" />
                  <span>Kerangka Jadwal Pelajaran Mingguan</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {CLASS_DATA[activeTab].schedule.map((item) => (
                    <div
                      key={item.day}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                    >
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#0B4F9E] dark:text-blue-400 pb-2 border-b border-slate-100 dark:border-slate-800">
                        {item.day}
                      </p>
                      <ul className="mt-3 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                        {item.slots.map((slot, i) => (
                          <li key={i} className="flex items-center gap-2">
                            <span className="font-mono text-xs text-slate-400 tabular-nums">
                              0{i + 1}
                            </span>
                            <span>{slot}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-5">
                <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                  <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[#157347] dark:text-emerald-400" />
                    <span>Program Prioritas Tingkat</span>
                  </h3>
                  <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                    {CLASS_DATA[activeTab].programs.map((prog, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#157347] dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{prog}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white">
                    Pengayaan & Remedial
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Peserta didik yang belum mencapai Kriteria Ketercapaian Tujuan Pembelajaran (KKTP) mendapatkan pendampingan remedial terstruktur, sementara siswa dengan capaian tinggi mengikuti program pengayaan olimpiade dan proyek literasi.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Asesmen & Program */}
        {activeTab === 'asesmen' && (
          <div className="space-y-10">
            {/* Formula Nilai Rapor & KKTP Resmi KSP 2026 */}
            <div className="p-6 sm:p-8 rounded-2xl bg-[#0B4F9E] text-white space-y-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#E5B84B]">
                <Calculator className="w-4 h-4" />
                <span>Standar Penilaian &amp; Kriteria Ketercapaian (KSP Bab IV)</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 space-y-2">
                  <p className="text-xs uppercase tracking-wider text-blue-200">Formula Resmi Nilai Rapor Semester</p>
                  <p className="font-mono text-lg sm:text-2xl font-bold">
                    Nilai Rapor = (65% × Sumatif Harian) + (35% × SAS)
                  </p>
                  <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
                    Setiap instrumen asesmen wajib memuat minimal <strong>20% soal penalaran tingkat tinggi (HOTS)</strong>, dengan nilai minimum rapor <strong>50</strong>.
                  </p>
                </div>
                <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-white/10 border border-white/15">
                    <p className="text-xs text-blue-200">KKTP (Kelas VII–IX)</p>
                    <p className="font-serif text-3xl font-bold text-[#E5B84B] mt-1 tabular-nums">75</p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/10 border border-white/15">
                    <p className="text-xs text-blue-200">Konten Penalaran HOTS</p>
                    <p className="font-serif text-3xl font-bold text-white mt-1 tabular-nums">≥ 20%</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/15 text-xs">
                <div><span className="font-mono font-bold text-[#E5B84B]">&lt; 70</span> · Kurang (Perlu Bimbingan)</div>
                <div><span className="font-mono font-bold text-[#E5B84B]">70 – 79</span> · Cukup</div>
                <div><span className="font-mono font-bold text-[#E5B84B]">80 – 89</span> · Baik</div>
                <div><span className="font-mono font-bold text-[#E5B84B]">90 – 100</span> · Sangat Baik</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  title: 'Asesmen Formatif & Diagnostik',
                  kicker: 'Pemantauan Berkala',
                  body: 'Dilaksanakan di awal dan selama proses pembelajaran untuk memetakan kesiapan belajar siswa dan menyesuaikan strategi Pembelajaran Mendalam guru di kelas.',
                },
                {
                  title: 'Asesmen Sumatif (SH, ASAS & ASAT)',
                  kicker: 'Evaluasi Semester Ganjil & Genap',
                  body: 'Mengukur ketercapaian tujuan pembelajaran melalui Sumatif Harian (bobot 65%) dan Sumatif Akhir Semester / Akhir Tahun (bobot 35%) pada Rapor Digital Madrasah (RDM).',
                },
                {
                  title: 'Kriteria Kenaikan Kelas & Kelulusan',
                  kicker: 'Standar Kelulusan Jenjang MTs',
                  body: 'Peserta didik mencapai kriteria Baik untuk rumpun PAI, Pendidikan Pancasila, dan PJOK serta maksimal 2 mata pelajaran wajib di bawah KKTP. Kelulusan kelas IX ditetapkan setelah menuntaskan program pembelajaran dan Asesmen Madrasah (AM).',
                },
                {
                  title: 'Pendampingan, Evaluasi & Pengembangan Profesional',
                  kicker: 'Jaminan Mutu Pendidik (KSP Bab V)',
                  body: 'Meliputi supervisi klinis, coaching & mentoring kepala madrasah, keaktifan KKG/MGMP, serta In-House Training (IHT) Pembelajaran Mendalam dan Kurikulum Berbasis Cinta bagi seluruh guru.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2"
                >
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                    {item.kicker}
                  </p>
                  <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed pt-1">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Kalender Pendidikan */}
        {activeTab === 'kalender' && (
          <div className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Kalender Pendidikan Resmi TP 2026/2027
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Berdasarkan SK Dirjen Pendis Kemenag RI No. 4860 Tahun 2026 (Dokumen KSP 2026 Bab IV).
                </p>
              </div>
              <a
                href={OFFICIAL_ASSETS.pdfKsp}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 border border-[#0B4F9E] dark:border-blue-400 rounded-lg whitespace-nowrap self-start"
              >
                <FileDown className="w-4 h-4" />
                <span>Unduh Kalender PDF (KSP 2026)</span>
              </a>
            </div>

            {/* Tabel Penjabaran Kalender Pendidikan 2026/2027 */}
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-4 font-semibold w-52">Tanggal / Rentang</th>
                    <th className="py-3.5 px-4 font-semibold">Kegiatan Resmi Madrasah</th>
                    <th className="py-3.5 px-4 font-semibold w-40">Kategori</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {KALENDER_PENDIDIKAN_2026_2027.map((row) => (
                    <tr key={`${row.date}-${row.event}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 tabular-nums whitespace-nowrap">
                        {row.date}
                      </td>
                      <td className="py-3 px-4 text-slate-800 dark:text-slate-200 font-medium">
                        {row.event}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {row.type}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Agenda Dinamis dari CMS */}
            <div className="space-y-4">
              <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                Agenda Kegiatan Terdekat (Dikelola via CMS)
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                {agenda.map((item) => (
                  <div
                    key={item.id}
                    className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-start"
                  >
                    <div className="md:col-span-3 font-mono text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 tabular-nums flex items-center gap-2">
                      <Calendar className="w-4 h-4 shrink-0" />
                      <span>
                        {item.dateStart}
                        {item.dateEnd ? ` s.d. ${item.dateEnd}` : ''}
                      </span>
                    </div>
                    <div className="md:col-span-9 space-y-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.category} · {item.location}
                      </p>
                      <h4 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                        {item.title}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
