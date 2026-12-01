import React from 'react';
import { FileDown, Printer, Target, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  GRADUATE_PROFILE_15,
  KSP_GOALS_LONG_TERM,
  KSP_GOALS_SHORT_TERM,
  KSP_MISSIONS_KEMENAG,
  KSP_VISION_KEYWORDS,
  NINE_CORE_VALUES,
  OFFICIAL_ASSETS,
  SEVEN_ATTITUDES,
  TWELVE_CULTURES,
} from '../data/initialData';

export const VisionMissionPage: React.FC = () => {
  const { settings } = useApp();

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
              Identitas &amp; Arah Pendidikan Madrasah · KSP 2026
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
              Visi, Misi, Nilai Dasar &amp; Tujuan Madrasah
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 max-w-2xl">
              Landasan filosofis dan arah strategis pengembangan pendidikan {settings.schoolName} ({settings.brandName}) menuju Indonesia Emas 2045.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-[#0B4F9E] rounded-lg"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak</span>
            </button>
            <a
              href={OFFICIAL_ASSETS.pdfVisiMisi}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 border border-[#0B4F9E] dark:border-blue-400 hover:bg-[#EDF4FC] dark:hover:bg-blue-950/40 rounded-lg"
            >
              <FileDown className="w-4 h-4" />
              <span>PDF Visi &amp; Misi</span>
            </a>
            <a
              href={OFFICIAL_ASSETS.pdfKsp}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg"
            >
              <FileDown className="w-4 h-4" />
              <span>Unduh KSP 2026</span>
            </a>
          </div>
        </div>

        {/* 01. Visi Madrasah & 5 Kata Kunci */}
        <section className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C69214] dark:text-[#E5B84B]">
            01. Visi Madrasah (KSP TP 2026/2027)
          </p>
          <blockquote className="py-8 border-y border-slate-200 dark:border-slate-800 space-y-4">
            <p className="font-serif text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white leading-snug">
              “{settings.visionProfile}”
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Dalam rangka mewujudkan <strong>Masyarakat yang Rukun, Maslahat, dan Cerdas Bersama Indonesia Maju Menuju Indonesia Emas 2045</strong> (selaras Visi Kementerian Agama RI).
            </p>
            <footer className="text-xs text-slate-500 dark:text-slate-400">
              Rumusan Operasional KOM/RKJM: “{settings.visionOfficial}”
            </footer>
          </blockquote>

          {/* 5 Kata Kunci Visi */}
          <div className="space-y-3">
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              Lima Kata Kunci Pencapaian Visi
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {KSP_VISION_KEYWORDS.map((item, idx) => (
                <div
                  key={item.keyword}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5"
                >
                  <p className="font-mono text-xs font-semibold text-[#C69214] dark:text-[#E5B84B] tabular-nums">
                    0{idx + 1}
                  </p>
                  <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white">
                    {item.keyword}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Motto Madrasah */}
        <section className="p-8 sm:p-10 rounded-2xl bg-[#0B4F9E] text-white text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#E5B84B]">
            Motto Resmi Madrasah (KSP 2026)
          </p>
          <p className="font-serif text-2xl sm:text-3xl font-bold">
            “{settings.motto}”
          </p>
          <p className="text-sm text-blue-100 max-w-xl mx-auto">
            {settings.tagline}
          </p>
        </section>

        {/* 02. Misi Madrasah */}
        <section className="space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
              02. Misi Madrasah
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Tujuh Misi Strategis Selaras Kebijakan Kemenag RI (2025–2029)
            </h2>
          </div>

          <ol className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
            {KSP_MISSIONS_KEMENAG.map((mission, idx) => (
              <li key={idx} className="py-4 flex items-start gap-5">
                <span className="font-mono text-sm font-semibold text-[#0B4F9E] dark:text-blue-400 tabular-nums pt-0.5">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <p className="text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                  {mission}
                </p>
              </li>
            ))}
          </ol>

          {/* Misi Operasional KOM/RKJM dari CMS */}
          <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
              Penjabaran Misi Operasional Pembelajaran (Dokumen KOM / RKJM)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700 dark:text-slate-300">
              {settings.missions.map((m, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#157347] dark:text-emerald-400 tabular-nums pt-0.5">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <p className="leading-relaxed">{m}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 03. 9 Nilai-Nilai Dasar (Core Values), 7 Sikap Dasar & 12 Budaya Madrasah */}
        <section className="space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400 mb-2">
              03. Nilai-Nilai Dasar, Sikap &amp; Budaya Madrasah
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Sembilan Nilai Dasar (Core Values) MASAMUDA BAJA
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {NINE_CORE_VALUES.map((val, idx) => (
              <div
                key={val.title}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#C69214] dark:text-[#E5B84B] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400 italic">
                    {val.en}
                  </span>
                </div>
                <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white mt-1.5">
                  {val.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {val.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-4">
              <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                Tujuh Sikap Dasar Warga Madrasah
              </h3>
              <ol className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800 text-sm">
                {SEVEN_ATTITUDES.map((att, idx) => (
                  <li key={att} className="py-2.5 flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{att}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-7 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
              <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                Dua Belas Budaya Madrasah
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700 dark:text-slate-300">
                {TWELVE_CULTURES.map((culture, idx) => (
                  <div key={culture} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#157347] dark:text-emerald-400 tabular-nums pt-0.5">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="leading-snug">{culture}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 04. Tujuan Pendidikan Berbasis Rapor Pendidikan 2025 */}
        <section className="space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400 mb-2">
              04. Tujuan Pendidikan Madrasah (KSP 2026)
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Target Jangka Panjang &amp; Jangka Pendek Berbasis Rapor Pendidikan 2025
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                <Target className="w-4 h-4" />
                <span>Tujuan Jangka Panjang (4 Tahun)</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {KSP_GOALS_LONG_TERM.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0B4F9E] dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400">
                <Target className="w-4 h-4" />
                <span>Tujuan Jangka Pendek (1 Tahun · TP 2026/2027)</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {KSP_GOALS_SHORT_TERM.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#157347] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 15 Profil Lulusan */}
          <div className="space-y-4">
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              Lima Belas Profil Lulusan MTSS Muhammadiyah 2 Banjarmasin
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {GRADUATE_PROFILE_15.map((prof, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3"
                >
                  <span className="font-mono text-xs font-semibold text-[#C69214] dark:text-[#E5B84B] tabular-nums pt-0.5">
                    {String(idx + 1).padStart(2, '0')}.
                  </span>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {prof}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

