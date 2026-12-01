import React, { useMemo, useState } from 'react';
import { Search, Trophy, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import type { Achievement } from '../types';

export const AchievementsPage: React.FC = () => {
  const { achievements } = useApp();
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedItem, setSelectedItem] = useState<Achievement | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(achievements.map((a) => a.category)));
    return ['Semua', ...unique];
  }, [achievements]);

  const filtered = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return achievements.filter((a) => {
      if (selectedCategory !== 'Semua' && a.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.recipient.toLowerCase().includes(q) ||
        a.level.toLowerCase().includes(q) ||
        a.rank.toLowerCase().includes(q) ||
        a.year.includes(q)
      );
    });
  }, [achievements, searchText, selectedCategory]);

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C69214] dark:text-[#E5B84B]">
            Rekam Jejak Keunggulan · Arsip Piala & Penghargaan
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            Prestasi MTSS Muhammadiyah 2 Banjarmasin
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
            Kumpulan penghargaan resmi siswa, pembina, dan lembaga di tingkat Kecamatan, Kota Banjarmasin, hingga Provinsi Kalimantan Selatan, termasuk Olimpiade Ahmad Dahlan (Olympicad), Hizbul Wathan, MTQ, dan Cerdas Cermat.
          </p>
        </div>

        {/* Search & Category Filter */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Cari nama lomba, peringkat, atau tahun..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
            />
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg overflow-x-auto">
            {categories.map((cat) => (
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

        {/* Achievements List / Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center border border-slate-200 dark:border-slate-800 rounded-xl">
            <p className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              Belum ada prestasi yang sesuai pencarian
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchText('');
                setSelectedCategory('Semua');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-[#0B4F9E] border border-[#0B4F9E] rounded-lg"
            >
              Tampilkan Semua Prestasi
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="group cursor-pointer rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col hover:border-[#0B4F9E]/60 transition-colors"
              >
                <div className="aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <SafeImage
                    src={item.photoUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#C69214] dark:text-[#E5B84B]">
                        {item.rank}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.level}</span>
                    </div>
                    <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white group-hover:text-[#0B4F9E] dark:group-hover:text-blue-400 transition-colors leading-snug">
                      {item.title}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate">{item.recipient}</span>
                    <span className="font-semibold text-[#0B4F9E] dark:text-blue-400 shrink-0 ml-2">
                      Detail →
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Achievement Detail Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="max-w-2xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-slate-900">
              <SafeImage
                src={selectedItem.photoUrl}
                alt={selectedItem.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="Tutup detail prestasi"
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-black/60 text-white hover:bg-black/80 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C69214] dark:text-[#E5B84B]">
                <Trophy className="w-4 h-4" />
                <span>
                  {selectedItem.rank} · {selectedItem.level} · {selectedItem.year}
                </span>
              </div>
              <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                {selectedItem.title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Peraih: <strong className="text-slate-800 dark:text-slate-200">{selectedItem.recipient}</strong> · Bidang: {selectedItem.category}
              </p>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                {selectedItem.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
