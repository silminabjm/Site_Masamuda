import React, { useMemo, useState } from 'react';
import { Search, FileDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_ASSETS } from '../data/initialData';
import { SafeImage } from '../components/SafeImage';

const CATEGORIES = ['Semua', 'Pimpinan', 'Guru Agama', 'Guru Umum', 'Tenaga Kependidikan'] as const;

export const TeachersPage: React.FC = () => {
  const { teachers, settings } = useApp();
  const [queryText, setQueryText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return teachers.filter((t) => {
      if (selectedCategory !== 'Semua' && t.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        t.name.toLowerCase().includes(q) ||
        t.position.toLowerCase().includes(q) ||
        t.subjects.toLowerCase().includes(q) ||
        t.education.toLowerCase().includes(q)
      );
    });
  }, [teachers, queryText, selectedCategory]);

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
              Sumber Daya Pendidik · Tahun Pelajaran {settings.academicYear}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
              Guru & Tenaga Kependidikan
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Direktori resmi pendidik berkualifikasi S1 dan S2 di {settings.schoolName}. Demi privasi data pribadi, informasi alamat rumah dan NIK tidak dipublikasikan secara terbuka.
            </p>
          </div>
          <a
            href={OFFICIAL_ASSETS.pdfGuru}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg whitespace-nowrap shrink-0 self-start md:self-end"
          >
            <FileDown className="w-4 h-4" />
            <span>Lihat Daftar Resmi PDF</span>
          </a>
        </div>

        {/* Ringkasan Profil PTK Resmi (KSP 2026) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Total SDM Yayasan
            </p>
            <p className="font-serif text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              11 Orang
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              10 Guru + 1 Tenaga Kependidikan
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Komposisi Pendidik
            </p>
            <p className="font-serif text-2xl font-bold text-[#0B4F9E] dark:text-blue-400 mt-1 tabular-nums">
              4 L · 6 P
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              GTY &amp; GTTY Aktif TP {settings.academicYear}
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Kualifikasi Akademik Guru
            </p>
            <p className="font-serif text-2xl font-bold text-[#157347] dark:text-emerald-400 mt-1 tabular-nums">
              3 S2 · 7 S1
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              100% Sarjana &amp; Pascasarjana
            </p>
          </div>
          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Tenaga Kependidikan
            </p>
            <p className="font-serif text-2xl font-bold text-[#C69214] dark:text-[#E5B84B] mt-1 tabular-nums">
              1 Orang (S1)
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tata Usaha &amp; Layanan Administrasi
            </p>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Cari nama guru, jabatan, atau mata pelajaran..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-white dark:bg-slate-800 text-[#0B4F9E] dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Count line */}
        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          Menampilkan {filtered.length} dari {teachers.length} pendidik aktif · Keterangan status: GTY (Guru Tetap Yayasan), GTTY (Guru Tidak Tetap Yayasan)
        </p>

        {/* Directory Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center border border-slate-200 dark:border-slate-800 rounded-xl">
            <p className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              Data tidak ditemukan
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Coba ubah kata kunci pencarian atau pilih kategori "Semua".
            </p>
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setSelectedCategory('Semua');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-[#0B4F9E] border border-[#0B4F9E] rounded-lg"
            >
              Reset Pencarian
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((teacher) => (
              <article
                key={teacher.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
              >
                <div className="aspect-[3/4] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <SafeImage
                    src={teacher.photoUrl}
                    alt={`Foto Resmi ${teacher.name}`}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#0B4F9E] dark:text-blue-400">
                        {teacher.category}
                      </span>
                      {' · '}
                      <span className="font-mono">{teacher.status}</span>
                    </p>
                    <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {teacher.name}
                    </h2>
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      {teacher.position}
                    </p>
                  </div>

                  <dl className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                    <div>
                      <dt className="text-slate-400">Mata Pelajaran</dt>
                      <dd className="font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                        {teacher.subjects}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">Pendidikan Terakhir</dt>
                      <dd className="text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                        {teacher.education}
                        {teacher.graduationYear ? ` (${teacher.graduationYear})` : ''}
                      </dd>
                    </div>
                    {teacher.tmt && (
                      <div>
                        <dt className="text-slate-400">TMT Tugas</dt>
                        <dd className="font-mono text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
                          {teacher.tmt}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
