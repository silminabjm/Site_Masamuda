import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  MapPin,
  ChevronLeft,
  ChevronRight,
  X,
  Play,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_ASSETS } from '../data/initialData';
import { SafeImage } from '../components/SafeImage';
import type { GalleryItem } from '../types';

const FEATURED_PROGRAMS = [
  {
    num: '01',
    title: 'Pendidikan Karakter Islami',
    desc: 'Pembinaan akhlakul karimah dalam keseharian madrasah melalui keteladanan guru, adab belajar, dan nilai-nilai Islam berkemajuan.',
    image: OFFICIAL_ASSETS.mushala,
  },
  {
    num: '02',
    title: 'Pembiasaan Ibadah & Tahfidz',
    desc: 'Tadarus Al-Qur’an setiap pagi, shalat Dhuha dan Zuhur berjamaah, serta bimbingan tahsin dan hafalan Al-Qur’an terprogram.',
    image: OFFICIAL_ASSETS.mushala,
  },
  {
    num: '03',
    title: 'Penguatan Literasi & Numerasi',
    desc: 'Peningkatan daya baca, penalaran logis, dan pemecahan masalah berbasis Kurikulum Merdeka di ruang kelas dan perpustakaan.',
    image: OFFICIAL_ASSETS.library,
  },
  {
    num: '04',
    title: 'Pembelajaran Berbasis Teknologi',
    desc: 'Integrasi mata pelajaran Informatika, pemanfaatan perangkat belajar digital, dan pembiasaan literasi teknologi yang bijak dan etis.',
    image: OFFICIAL_ASSETS.classroom,
  },
  {
    num: '05',
    title: 'Pengembangan Bakat & Minat',
    desc: 'Wadah aktualisasi siswa melalui Kepanduan Hizbul Wathan, Ikatan Pelajar Muhammadiyah (IPM), UKS, seni Islami, dan olahraga.',
    image: OFFICIAL_ASSETS.courtyard,
  },
  {
    num: '06',
    title: 'Pendidikan Kemuhammadiyahan',
    desc: 'Menanamkan semangat dakwah amar ma’ruf nahi munkar, kepedulian sosial, serta kepemimpinan pelajar Muhammadiyah sejak dini.',
    image: OFFICIAL_ASSETS.campusHero,
  },
];

export const HomePage: React.FC = () => {
  const { settings, news, gallery, agenda, achievements, navigate } = useApp();
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const leadNews = news[0];
  const secondaryNews = news.slice(1, 3);
  const briefNews = news.slice(3, 5);

  const stats = [
    { label: 'Peserta Didik', value: String(settings.studentCount), unit: 'Siswa Aktif' },
    { label: 'Pendidik', value: String(settings.teacherCount), unit: 'Guru S1 & S2' },
    { label: 'Tenaga Kependidikan', value: String(settings.staffCount), unit: 'Staf & Pembina' },
    { label: 'Rombongan Belajar', value: String(settings.classCount), unit: 'Kelas VII – IX' },
    { label: 'Prestasi Tercatat', value: `${Math.max(settings.achievementCount, achievements.length)}+`, unit: 'Kota & Provinsi' },
    { label: 'Tahun Berdiri', value: String(settings.foundedYear), unit: 'Angkatan XXI+' },
  ];

  const featuredGallery = gallery.slice(0, 6);
  const currentCarousel = featuredGallery[galleryIndex % Math.max(featuredGallery.length, 1)];

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0">
          <SafeImage
            src={OFFICIAL_ASSETS.campusHero}
            alt="Gedung MTSS Muhammadiyah 2 Banjarmasin"
            loading="eager"
            className="w-full h-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071A36]/95 via-[#092852]/80 to-[#071A36]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071A36] via-transparent to-transparent" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl space-y-6">
            <p className="text-xs sm:text-sm font-medium tracking-wider uppercase text-[#E5B84B]">
              Portal Resmi Pendidikan · Majelis Dikdasmen PCM Banjarmasin 6 · Kementerian Agama RI
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.12] tracking-tight text-white">
              Selamat Datang di Website Resmi MASAMUDA BAJA
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              <strong className="font-semibold text-white">{settings.schoolName}</strong> — {settings.tagline}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('pmbm')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-950 bg-[#E5B84B] hover:bg-[#D4A432] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Pendaftaran Murid Baru</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('profil')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <span>Profil Madrasah</span>
              </button>
            </div>
          </div>
        </div>

        {/* Institutional Trust & Operational Ribbon */}
        <div className="relative border-t border-white/15 bg-[#06142A]/90">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums">
              <span>NSM 121263710023</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>NPSN 30315485</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span className="text-[#E5B84B] font-semibold">Terakreditasi B</span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>Tahun Pelajaran {settings.academicYear}</span>
            </div>
            <button
              type="button"
              onClick={() => navigate('kontak')}
              className="text-slate-200 hover:text-[#E5B84B] transition-colors font-medium"
            >
              Jl. Kelayan B. Timur Gg. Baja No. 5, Banjarmasin Selatan →
            </button>
          </div>
        </div>
      </section>

      {/* 2. STATISTIK MADRASAH (Full-width structured strip) */}
      <section className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6 lg:gap-0 lg:divide-x lg:divide-slate-200 dark:lg:divide-slate-800">
            {stats.map((stat) => (
              <div key={stat.label} className="lg:px-6 first:lg:pl-0 last:lg:pr-0">
                <p className="font-mono text-3xl sm:text-4xl font-semibold text-[#0B4F9E] dark:text-blue-400 tabular-nums tracking-tight">
                  {stat.value}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {stat.label}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{stat.unit}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SAMBUTAN KEPALA MADRASAH */}
      <section className="py-20 bg-white dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-4 flex flex-col">
              <div className="relative flex-1 min-h-[360px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
                <SafeImage
                  src={settings.principalPhotoUrl}
                  alt={`Foto Resmi ${settings.principalName} — ${settings.principalTitle}`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                <p className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                  {settings.principalName}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  {settings.principalTitle}
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                  NBM. {settings.principalNbm} · Pengabdian sejak Juli 2001
                </p>
              </div>
            </div>

            <div className="lg:col-span-8 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                  Sambutan Kepala Madrasah
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
                  Menyiapkan Generasi Berilmu, Berakhlak Mulia, dan Berkemajuan
                </h2>
                <blockquote className="py-5 border-y border-slate-200 dark:border-slate-800 font-serif italic text-lg sm:text-xl text-slate-700 dark:text-slate-200 leading-relaxed">
                  “{settings.principalQuote}”
                </blockquote>
                <div className="text-slate-600 dark:text-slate-300 text-base leading-relaxed space-y-4 max-w-prose">
                  {settings.principalWelcome
                    .split('\n\n')
                    .slice(0, 3)
                    .map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                </div>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('kepala-madrasah')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg transition-colors"
                >
                  <span>Baca Selengkapnya</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('visi-misi')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-[#0B4F9E] rounded-lg transition-colors"
                >
                  <span>Visi, Misi & Tujuan</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PROGRAM UNGGULAN MADRASAH */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400 mb-2">
                Program Pendidikan & Pembinaan
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                Enam Pilar Program Unggulan Madrasah
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('akademik')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Lihat Kurikulum & Akademik</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {FEATURED_PROGRAMS.map((prog) => (
              <div
                key={prog.num}
                className="pt-6 border-t border-slate-300 dark:border-slate-700 flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[#C69214] dark:text-[#E5B84B] tabular-nums">
                    {prog.num}.
                  </span>
                  <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white mt-2 mb-3">
                    {prog.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {prog.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BERITA TERBARU (Editorial 3-Tier Salience) */}
      <section className="py-20 bg-white dark:bg-[#0B1120]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400 mb-2">
                Warta & Pengumuman Resmi
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                Berita Terbaru Madrasah
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('berita')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Semua Berita & Arsip</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {leadNews && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Tier 1: Lead Story */}
              <article
                onClick={() => navigate('berita', leadNews.id)}
                className="lg:col-span-7 group cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <SafeImage
                    src={leadNews.coverUrl}
                    alt={leadNews.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="mt-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-[#0B4F9E] dark:text-blue-400">
                      {leadNews.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{leadNews.publishedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{leadNews.authorName}</span>
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white group-hover:text-[#0B4F9E] dark:group-hover:text-blue-400 transition-colors leading-snug">
                    {leadNews.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {leadNews.excerpt}
                  </p>
                </div>
              </article>

              {/* Tier 2 & 3: Secondary Features & Brief List */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
                <div className="space-y-6">
                  {secondaryNews.map((item) => (
                    <article
                      key={item.id}
                      onClick={() => navigate('berita', item.id)}
                      className="group cursor-pointer grid grid-cols-12 gap-4 pb-6 border-b border-slate-200 dark:border-slate-800"
                    >
                      <div className="col-span-4 aspect-[4/3] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-900">
                        <SafeImage
                          src={item.coverUrl}
                          alt={item.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="col-span-8 space-y-1.5">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-[#157347] dark:text-emerald-400">
                            {item.category}
                          </span>
                          {' · '}
                          <span className="font-mono tabular-nums">{item.publishedDate}</span>
                        </p>
                        <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white group-hover:text-[#0B4F9E] dark:group-hover:text-blue-400 transition-colors leading-snug line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                          {item.excerpt}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>

                {briefNews.length > 0 && (
                  <div className="space-y-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                      Informasi Lainnya
                    </p>
                    {briefNews.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigate('berita', item.id)}
                        className="w-full text-left group flex items-start justify-between gap-4 py-2 border-b border-slate-100 dark:border-slate-800/80"
                      >
                        <div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {item.category} · <span className="font-mono">{item.publishedDate}</span>
                          </p>
                          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 group-hover:text-[#0B4F9E] dark:group-hover:text-blue-400 mt-0.5">
                            {item.title}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 mt-1 group-hover:translate-x-0.5 transition-transform" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. GALERI KEGIATAN (Carousel + Grid) & 7. AGENDA MADRASAH */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Galeri */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400 mb-1.5">
                  Dokumentasi Madrasah
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  Galeri Foto & Video
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('galeri')}
                className="text-sm font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
              >
                Buka Galeri Lengkap →
              </button>
            </div>

            {currentCarousel && (
              <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 aspect-[16/10]">
                <SafeImage
                  src={currentCarousel.mediaUrl}
                  alt={currentCarousel.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end justify-between gap-4">
                  <div className="text-white space-y-1">
                    <p className="text-xs text-[#E5B84B] font-medium">
                      {currentCarousel.category} · <span className="font-mono">{currentCarousel.eventDate}</span>
                    </p>
                    <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug">
                      {currentCarousel.title}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      aria-label="Foto sebelumnya"
                      onClick={() =>
                        setGalleryIndex((prev) =>
                          prev === 0 ? featuredGallery.length - 1 : prev - 1
                        )
                      }
                      className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Foto berikutnya"
                      onClick={() =>
                        setGalleryIndex((prev) => (prev + 1) % featuredGallery.length)
                      }
                      className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center backdrop-blur-xs transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {featuredGallery.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setGalleryIndex(idx);
                    setLightboxItem(item);
                  }}
                  className={`relative aspect-square rounded-lg overflow-hidden border transition-all ${
                    idx === galleryIndex
                      ? 'border-[#0B4F9E] ring-2 ring-[#0B4F9E]/30'
                      : 'border-slate-200 dark:border-slate-800 opacity-80 hover:opacity-100'
                  }`}
                >
                  <SafeImage src={item.mediaUrl} alt={item.title} className="w-full h-full object-cover" />
                  {item.mediaType === 'video' && (
                    <span className="absolute inset-0 bg-black/35 flex items-center justify-center text-white">
                      <Play className="w-4 h-4 fill-current" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Agenda Madrasah */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#C69214] dark:text-[#E5B84B] mb-1.5">
                    Kalender Akademik
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                    Agenda Madrasah
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('akademik')}
                  className="text-sm font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline whitespace-nowrap shrink-0"
                >
                  Kalender →
                </button>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                {agenda.slice(0, 5).map((ev) => (
                  <div key={ev.id} className="py-4 flex items-start gap-4">
                    <div className="w-24 shrink-0 font-mono text-xs text-[#0B4F9E] dark:text-blue-400 font-semibold tabular-nums pt-0.5">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 shrink-0" />
                        <span>{ev.dateStart}</span>
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400">{ev.category}</p>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                        {ev.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{ev.location}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact PMBM CTA strip */}
            <div className="p-6 rounded-xl bg-[#0B4F9E] text-white space-y-3">
              <p className="text-xs uppercase tracking-widest text-[#E5B84B] font-semibold">
                Penerimaan Murid Baru 2027/2028
              </p>
              <h3 className="font-serif text-xl font-bold">
                Bergabung Bersama Keluarga Besar MASAMUDA BAJA
              </h3>
              <p className="text-sm text-blue-100 leading-relaxed">
                {settings.pmbmSchedule ===
                'Gelombang I: Januari – April 2026 · Gelombang II: Mei – Juli 2026'
                  ? 'Gelombang I: Januari – April 2027 · Gelombang II: Mei – Juli 2027'
                  : settings.pmbmSchedule}
                . Tersedia jalur Reguler, Prestasi, Tahfidz, dan Afirmasi KIP.
              </p>
              <div className="pt-1 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigate('pmbm')}
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-[#E5B84B] hover:bg-[#D4A432] rounded-lg transition-colors"
                >
                  Daftar Online Sekarang
                </button>
                <button
                  type="button"
                  onClick={() => navigate('layanan')}
                  className="px-4 py-2 text-xs font-semibold text-white border border-white/30 hover:bg-white/10 rounded-lg transition-colors"
                >
                  Unduh Formulir
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="max-w-4xl w-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-slate-950">
              <SafeImage
                src={lightboxItem.mediaUrl}
                alt={lightboxItem.title}
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                aria-label="Tutup lightbox"
                onClick={() => setLightboxItem(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-black/60 text-white hover:bg-black/80 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {lightboxItem.category} · <span className="font-mono">{lightboxItem.eventDate}</span>
                </p>
                <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white mt-1">
                  {lightboxItem.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                  {lightboxItem.caption}
                </p>
              </div>
              {lightboxItem.mediaType === 'video' && lightboxItem.videoUrl && (
                <a
                  href={lightboxItem.videoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg whitespace-nowrap shrink-0"
                >
                  Tonton di YouTube
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
