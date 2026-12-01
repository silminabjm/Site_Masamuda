import React, { useMemo, useState } from 'react';
import { Play, X, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';

const GALLERY_CATEGORIES = [
  'Semua',
  'Kegiatan belajar mengajar',
  'Upacara dan peringatan nasional',
  'Kegiatan Muhammadiyah',
  'Kegiatan keagamaan',
  'Fortasi/MATAMUDA',
  'Kegiatan IPM',
  'PMBM',
  'Wisuda dan pelepasan siswa',
  'Kegiatan sosial',
  'Prestasi siswa',
  'Dokumentasi guru',
];

export const GalleryPage: React.FC = () => {
  const { gallery } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'photo' | 'video'>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered = useMemo(() => {
    return gallery.filter((item) => {
      if (mediaFilter !== 'all' && item.mediaType !== mediaFilter) return false;
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) return false;
      return true;
    });
  }, [gallery, mediaFilter, selectedCategory]);

  const activeLightbox = lightboxIdx !== null ? filtered[lightboxIdx] ?? null : null;

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
              Arsip Visual MASAMUDA BAJA
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
              Galeri Foto & Video Kegiatan
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300">
              Dokumentasi pembelajaran kelas, kegiatan keagamaan, FORTASI/MATAMUDA, kiprah IPM, kepanduan Hizbul Wathan, dan prestasi madrasah.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg self-start md:self-end shrink-0">
            {[
              { id: 'all' as const, label: 'Semua Media' },
              { id: 'photo' as const, label: 'Galeri Foto' },
              { id: 'video' as const, label: 'Galeri Video' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMediaFilter(m.id)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  mediaFilter === m.id
                    ? 'bg-white dark:bg-slate-800 text-[#0B4F9E] dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg overflow-x-auto">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat
                  ? 'bg-white dark:bg-slate-800 text-[#0B4F9E] dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Masonry-style Responsive Grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center border border-slate-200 dark:border-slate-800 rounded-xl">
            <p className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              Belum ada dokumentasi pada kategori ini
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Semua');
                setMediaFilter('all');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-[#0B4F9E] border border-[#0B4F9E] rounded-lg"
            >
              Lihat Semua Dokumentasi
            </button>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filtered.map((item, idx) => (
              <figure
                key={item.id}
                onClick={() => setLightboxIdx(idx)}
                className="break-inside-avoid group cursor-pointer rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
              >
                <div className="relative overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <SafeImage
                    src={item.mediaUrl}
                    alt={item.title}
                    className={`w-full object-cover group-hover:scale-[1.03] transition-transform duration-300 ${
                      idx % 3 === 0 ? 'aspect-[4/3]' : idx % 3 === 1 ? 'aspect-[16/10]' : 'aspect-square'
                    }`}
                  />
                  {item.mediaType === 'video' && (
                    <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-white/90 text-[#0B4F9E] flex items-center justify-center shadow-md">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  )}
                </div>
                <figcaption className="p-4 space-y-1.5">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.category} · <span className="font-mono">{item.eventDate}</span>
                    {item.mediaType === 'video' ? ' · Video' : ''}
                  </p>
                  <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0B4F9E] dark:group-hover:text-blue-400 leading-snug">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Viewer */}
      {activeLightbox && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="max-w-4xl w-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-slate-950 flex items-center justify-center">
              <SafeImage
                src={activeLightbox.mediaUrl}
                alt={activeLightbox.title}
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setLightboxIdx(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-black/60 text-white hover:bg-black/80 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Sebelumnya"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length)
                    }
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-black/60 text-white hover:bg-black/80 flex items-center justify-center"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Berikutnya"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % filtered.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-black/60 text-white hover:bg-black/80 flex items-center justify-center"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
            <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {activeLightbox.category} · <span className="font-mono">{activeLightbox.eventDate}</span> ·{' '}
                  <span className="font-mono">
                    {lightboxIdx + 1}/{filtered.length}
                  </span>
                </p>
                <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {activeLightbox.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {activeLightbox.caption}
                </p>
              </div>
              {activeLightbox.mediaType === 'video' && activeLightbox.videoUrl && (
                <a
                  href={activeLightbox.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg whitespace-nowrap shrink-0"
                >
                  <span>Buka Video</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
