import React, { useMemo, useState } from 'react';
import { Search, ArrowLeft, Share2, Printer, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';

const NEWS_CATEGORIES = [
  'Semua',
  'Berita Madrasah',
  'Pengumuman',
  'Informasi Akademik',
  'Kegiatan Keagamaan',
  'Kegiatan IPM',
  'Prestasi',
  'Informasi Guru',
  'Informasi Siswa',
  'Informasi PMBM',
  'Artikel Pendidikan',
];

export const NewsPage: React.FC = () => {
  const { news, activeNewsId, navigate, showToast } = useApp();
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedArchive, setSelectedArchive] = useState('Semua');
  const [copied, setCopied] = useState(false);

  const activeArticle = useMemo(
    () => (activeNewsId ? news.find((n) => n.id === activeNewsId) ?? null : null),
    [news, activeNewsId]
  );

  const archives = useMemo(() => {
    const months = Array.from(new Set(news.map((n) => n.publishedDate.slice(0, 7)))).sort((a, b) =>
      b.localeCompare(a)
    );
    return ['Semua', ...months];
  }, [news]);

  const filteredNews = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return news.filter((item) => {
      if (selectedCategory !== 'Semua' && item.category !== selectedCategory) return false;
      if (selectedArchive !== 'Semua' && !item.publishedDate.startsWith(selectedArchive)) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.excerpt.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [news, searchText, selectedCategory, selectedArchive]);

  const handleCopyShare = async (title: string) => {
    try {
      await navigator.clipboard.writeText(`${title} — ${window.location.href}`);
      setCopied(true);
      showToast('Tautan berita berhasil disalin.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Tautan siap dibagikan dari bilah alamat browser.');
    }
  };

  // Single Article Detail View
  if (activeArticle) {
    const related = news
      .filter((n) => n.id !== activeArticle.id)
      .sort((a, b) =>
        a.category === activeArticle.category && b.category !== activeArticle.category ? -1 : 1
      )
      .slice(0, 3);

    const shareUrl = encodeURIComponent(window.location.href);
    const shareText = encodeURIComponent(`${activeArticle.title} – MTSS Muhammadiyah 2 Banjarmasin`);

    return (
      <article className="py-14 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={() => navigate('berita', null)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline no-print"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Berita</span>
          </button>

          <header className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-[#0B4F9E] dark:text-blue-400">
                {activeArticle.category}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeArticle.publishedDate}</span>
              <span aria-hidden="true">·</span>
              <span>Oleh {activeArticle.authorName}</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
              {activeArticle.title}
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeArticle.excerpt}
            </p>
          </header>

          <div className="aspect-[16/9] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
            <SafeImage
              src={activeArticle.coverUrl}
              alt={activeArticle.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-5 text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-prose">
            {activeArticle.content.split('\n\n').map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>

          {/* Tags & Share Bar */}
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Topik: {activeArticle.tags.join(' · ')}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:border-[#0B4F9E]"
              >
                Bagikan WhatsApp
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:border-[#0B4F9E]"
              >
                Facebook
              </a>
              <button
                type="button"
                onClick={() => handleCopyShare(activeArticle.title)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:border-[#0B4F9E]"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#157347]" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin' : 'Salin Tautan'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-md hover:border-[#0B4F9E]"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Cetak</span>
              </button>
            </div>
          </div>

          {/* Related News */}
          {related.length > 0 && (
            <section className="pt-10 border-t border-slate-200 dark:border-slate-800 space-y-6 no-print">
              <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Berita Terkait
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {related.map((rel) => (
                  <article
                    key={rel.id}
                    onClick={() => navigate('berita', rel.id)}
                    className="group cursor-pointer space-y-2.5"
                  >
                    <div className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800">
                      <SafeImage
                        src={rel.coverUrl}
                        alt={rel.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {rel.category} · <span className="font-mono">{rel.publishedDate}</span>
                    </p>
                    <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0B4F9E] dark:group-hover:text-blue-400 leading-snug line-clamp-2">
                      {rel.title}
                    </h3>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
            Publikasi & Warta Resmi
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            Berita & Informasi Madrasah
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            Pengumuman resmi, kegiatan keagamaan, informasi akademik, kiprah IPM, prestasi, serta artikel pendidikan MTSS Muhammadiyah 2 Banjarmasin.
          </p>
        </div>

        {/* Search, Archive & Categories */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Cari judul berita, pengumuman, atau topik..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
              />
            </div>
            <select
              aria-label="Filter arsip bulan dan tahun"
              value={selectedArchive}
              onChange={(e) => setSelectedArchive(e.target.value)}
              className="px-3.5 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
            >
              {archives.map((arch) => (
                <option key={arch} value={arch}>
                  {arch === 'Semua' ? 'Semua Arsip Bulan/Tahun' : `Arsip ${arch}`}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg overflow-x-auto">
            {NEWS_CATEGORIES.map((cat) => (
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
        </div>

        {/* Articles Grid */}
        {filteredNews.length === 0 ? (
          <div className="py-16 text-center border border-slate-200 dark:border-slate-800 rounded-xl">
            <p className="font-serif text-xl font-bold text-slate-900 dark:text-white">
              Belum ada berita pada kategori atau filter ini
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchText('');
                setSelectedCategory('Semua');
                setSelectedArchive('Semua');
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-[#0B4F9E] border border-[#0B4F9E] rounded-lg"
            >
              Tampilkan Semua Berita
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredNews.map((item) => (
              <article
                key={item.id}
                onClick={() => navigate('berita', item.id)}
                className="group cursor-pointer flex flex-col justify-between pb-6 border-b border-slate-200 dark:border-slate-800"
              >
                <div className="space-y-4">
                  <div className="aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                    <SafeImage
                      src={item.coverUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-[#0B4F9E] dark:text-blue-400">
                        {item.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.publishedDate}</span>
                    </div>
                    <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white group-hover:text-[#0B4F9E] dark:group-hover:text-blue-400 transition-colors leading-snug">
                      {item.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                      {item.excerpt}
                    </p>
                  </div>
                </div>
                <div className="pt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{item.authorName}</span>
                  <span className="font-semibold text-[#0B4F9E] dark:text-blue-400">
                    Baca Selengkapnya →
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
