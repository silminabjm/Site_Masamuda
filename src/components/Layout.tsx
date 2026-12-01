import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Menu,
  X,
  Sun,
  Moon,
  Lock,
  MapPin,
  Mail,
  Phone,
  ExternalLink,
  Instagram,
  Facebook,
  Youtube,
  Share2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OFFICIAL_ASSETS } from '../data/initialData';
import type { PageId } from '../types';

interface NavDropdownItem {
  label: string;
  page: PageId;
  desc: string;
}

interface NavGroup {
  label: string;
  page?: PageId;
  children?: NavDropdownItem[];
}

const NAV_GROUPS: NavGroup[] = [
  { label: 'Beranda', page: 'beranda' },
  {
    label: 'Profil',
    children: [
      { label: 'Profil Madrasah', page: 'profil', desc: 'Sejarah, identitas, struktur, sarpras & akreditasi' },
      { label: 'Visi, Misi & Tujuan', page: 'visi-misi', desc: 'Arah kebijakan, motto & nilai utama madrasah' },
      { label: 'Kepala Madrasah', page: 'kepala-madrasah', desc: 'Profil resmi & sambutan Mulhan, S.E.' },
      { label: 'Guru & Tendik', page: 'guru', desc: 'Direktori pendidik dan tenaga kependidikan' },
    ],
  },
  {
    label: 'Akademik',
    children: [
      { label: 'Akademik & Kurikulum', page: 'akademik', desc: 'Kurikulum Merdeka, jadwal kelas VII, VIII & IX' },
      { label: 'Kesiswaan', page: 'kesiswaan', desc: 'Data rombel, IPM, ekstrakurikuler, BK & alumni' },
      { label: 'Prestasi Madrasah', page: 'prestasi', desc: 'Capaian siswa, guru & piala kelembagaan' },
    ],
  },
  {
    label: 'Informasi',
    children: [
      { label: 'Berita & Pengumuman', page: 'berita', desc: 'Kabar terkini, informasi akademik & artikel' },
      { label: 'Galeri Foto & Video', page: 'galeri', desc: 'Dokumentasi kegiatan belajar, IPM & Muhammadiyah' },
    ],
  },
  {
    label: 'Layanan',
    children: [
      { label: 'Layanan Digital', page: 'layanan', desc: 'Unduh dokumen resmi, formulir & aspirasi' },
      { label: 'Kontak & Lokasi', page: 'kontak', desc: 'Alamat resmi, peta lokasi & formulir pesan' },
      { label: 'Dashboard Admin CMS', page: 'admin', desc: 'Portal pengelolaan konten administrator' },
    ],
  },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentPage, navigate, isDark, toggleDark, settings, toast } = useApp();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<'privasi' | 'ketentuan' | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
        setLegalModal(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleNav = (page: PageId) => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    navigate(page);
  };

  const isGroupActive = (group: NavGroup) => {
    if (group.page && group.page === currentPage) return true;
    return group.children?.some((c) => c.page === currentPage) ?? false;
  };

  if (currentPage === 'admin') {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
        {children}
        {toast && (
          <div
            role="status"
            className="fixed bottom-6 right-6 z-50 max-w-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-3.5 rounded-lg shadow-lg text-sm font-medium border border-slate-700 dark:border-slate-200"
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Strict 3-Zone Institutional Top Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 no-print">
        <div
          ref={navRef}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8"
        >
          {/* Zone 1: Brand Wordmark (Single Line, Official Logo) */}
          <button
            type="button"
            onClick={() => handleNav('beranda')}
            className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4F9E] rounded-md py-1"
          >
            <img
              src={OFFICIAL_ASSETS.logo}
              alt="Logo Resmi MTSS Muhammadiyah 2 Banjarmasin"
              className="w-9 h-9 object-contain shrink-0 rounded-sm bg-white p-0.5"
              referrerPolicy="no-referrer"
            />
            <span className="font-serif text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
              <span className="hidden lg:inline">MTSS Muhammadiyah 2 Banjarmasin</span>
              <span className="lg:hidden">MASAMUDA BAJA</span>
            </span>
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links with Accessible Dropdowns */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Navigasi Utama">
            {NAV_GROUPS.map((group) => {
              const active = isGroupActive(group);
              if (group.page && !group.children) {
                return (
                  <button
                    key={group.label}
                    type="button"
                    onClick={() => handleNav(group.page!)}
                    className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                      active
                        ? 'text-[#0B4F9E] dark:text-blue-400 border-[#0B4F9E] dark:border-blue-400'
                        : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-[#0B4F9E] dark:hover:text-blue-400'
                    }`}
                  >
                    {group.label}
                  </button>
                );
              }

              const isOpen = openDropdown === group.label;
              return (
                <div key={group.label} className="relative">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenDropdown(isOpen ? null : group.label)}
                    className={`flex items-center gap-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                      active || isOpen
                        ? 'text-[#0B4F9E] dark:text-blue-400 border-[#0B4F9E] dark:border-blue-400'
                        : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-[#0B4F9E] dark:hover:text-blue-400'
                    }`}
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {isOpen && group.children && (
                    <div className="absolute left-0 mt-3 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg py-2 z-50">
                      {group.children.map((item) => (
                        <button
                          key={item.page}
                          type="button"
                          onClick={() => handleNav(item.page)}
                          className={`w-full text-left px-4 py-2.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/80 ${
                            currentPage === item.page
                              ? 'bg-[#EDF4FC] dark:bg-blue-950/50'
                              : ''
                          }`}
                        >
                          <div
                            className={`text-sm font-semibold ${
                              currentPage === item.page
                                ? 'text-[#0B4F9E] dark:text-blue-400'
                                : 'text-slate-900 dark:text-slate-100'
                            }`}
                          >
                            {item.label}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                            {item.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action Button (+ Mobile Menu Button on small screens) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('pmbm')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0B4F9E]"
            >
              PMBM 2027/2028
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Buka menu navigasi"
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1120] max-h-[80vh] overflow-y-auto px-4 py-5 space-y-5">
            <button
              type="button"
              onClick={() => handleNav('pmbm')}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg transition-colors"
            >
              Pendaftaran Murid Baru (PMBM 2027/2028)
            </button>

            <div className="space-y-4">
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1.5">
                  {group.page ? (
                    <button
                      type="button"
                      onClick={() => handleNav(group.page!)}
                      className={`w-full text-left py-2 px-2 text-sm font-semibold rounded-md ${
                        currentPage === group.page
                          ? 'text-[#0B4F9E] dark:text-blue-400 bg-[#EDF4FC] dark:bg-blue-950/40'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {group.label}
                    </button>
                  ) : (
                    <>
                      <p className="px-2 text-xs font-semibold tracking-wider uppercase text-slate-400 dark:text-slate-500">
                        {group.label}
                      </p>
                      <div className="grid grid-cols-1 gap-1 pl-2">
                        {group.children?.map((child) => (
                          <button
                            key={child.page}
                            type="button"
                            onClick={() => handleNav(child.page)}
                            className={`w-full text-left py-2 px-3 text-sm rounded-md ${
                              currentPage === child.page
                                ? 'text-[#0B4F9E] dark:text-blue-400 font-semibold bg-[#EDF4FC] dark:bg-blue-950/40'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            {child.label}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <button
                type="button"
                onClick={toggleDark}
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>{isDark ? 'Mode Terang' : 'Mode Gelap'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNav('admin')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0B4F9E] dark:text-blue-400"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Portal Admin</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* 4-Column Institutional Footer */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-slate-800/80">
            {/* Kolom 1: Identitas */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src={OFFICIAL_ASSETS.logo}
                  alt="Logo MTSS Muhammadiyah 2 Banjarmasin"
                  className="w-12 h-12 object-contain bg-white rounded-md p-1 shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h2 className="font-serif text-base font-bold text-white leading-snug">
                    {settings.schoolName}
                  </h2>
                  <p className="text-xs font-medium text-[#E5B84B] tracking-wide">
                    {settings.brandName}
                  </p>
                </div>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                {settings.tagline}
              </p>
              <p className="text-xs text-slate-400 font-mono tabular-nums">
                NSM: 121263710023 · NPSN: 30315485 · Akreditasi B
              </p>
              <p className="text-xs text-slate-500">
                Di bawah naungan Kementerian Agama RI & Majelis Dikdasmen PCM Banjarmasin 6.
              </p>
            </div>

            {/* Kolom 2: Navigasi */}
            <div>
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-white mb-4">
                Navigasi Utama
              </h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { label: 'Profil Madrasah', page: 'profil' as PageId },
                  { label: 'Visi, Misi & Tujuan', page: 'visi-misi' as PageId },
                  { label: 'Guru & Tenaga Kependidikan', page: 'guru' as PageId },
                  { label: 'Akademik & Kurikulum', page: 'akademik' as PageId },
                  { label: 'Kesiswaan & IPM', page: 'kesiswaan' as PageId },
                  { label: 'Prestasi Madrasah', page: 'prestasi' as PageId },
                  { label: 'Berita & Pengumuman', page: 'berita' as PageId },
                  { label: 'Galeri Kegiatan', page: 'galeri' as PageId },
                  { label: 'PMBM Online', page: 'pmbm' as PageId },
                ].map((item) => (
                  <li key={item.page}>
                    <button
                      type="button"
                      onClick={() => handleNav(item.page)}
                      className="text-slate-400 hover:text-white transition-colors"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kolom 3: Informasi Kontak & Peta */}
            <div className="space-y-4">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-white mb-4">
                Informasi Kontak
              </h3>
              <div className="space-y-3 text-sm text-slate-400">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#E5B84B] shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{settings.address}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#E5B84B] shrink-0" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-white transition-colors"
                  >
                    {settings.email}
                  </a>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#E5B84B] shrink-0" />
                  <a
                    href={`https://wa.me/${settings.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-white transition-colors font-mono tabular-nums"
                  >
                    +62 811-514-443 (WhatsApp Resmi)
                  </a>
                </div>
              </div>
              <a
                href="https://maps.google.com/?q=MTs+Muhammadiyah+2+Banjarmasin+Jl.+Kelayan+B+Timur+Gg+Baja+No+5"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-white hover:text-[#E5B84B] transition-colors pt-1"
              >
                <span>Buka Peta Lokasi di Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Kolom 4: Media Sosial & Utilitas */}
            <div className="space-y-5">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-white mb-4">
                Media Sosial MASAMUDA BAJA
              </h3>
              <ul className="space-y-2.5 text-sm text-slate-400">
                <li>
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                  >
                    <Instagram className="w-4 h-4 text-[#E5B84B]" />
                    <span>Instagram · @masamudabaja</span>
                  </a>
                </li>
                <li>
                  <a
                    href={settings.facebookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                  >
                    <Facebook className="w-4 h-4 text-[#E5B84B]" />
                    <span>Facebook · MASAMUDA BAJA</span>
                  </a>
                </li>
                <li>
                  <a
                    href={settings.tiktokUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                  >
                    <Share2 className="w-4 h-4 text-[#E5B84B]" />
                    <span>TikTok · @masamudabaja</span>
                  </a>
                </li>
                <li>
                  <a
                    href={settings.youtubeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2.5 hover:text-white transition-colors"
                  >
                    <Youtube className="w-4 h-4 text-[#E5B84B]" />
                    <span>YouTube · MASAMUDA BAJA</span>
                  </a>
                </li>
              </ul>

              <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={toggleDark}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-300 border border-slate-700 hover:border-slate-500 rounded-md transition-colors"
                >
                  {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{isDark ? 'Mode Terang' : 'Mode Gelap'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('admin')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 border border-slate-700 hover:border-slate-500 rounded-md transition-colors"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Login Admin CMS</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <div>
              <p className="text-slate-400">
                © 2026 MTSS Muhammadiyah 2 Banjarmasin – MASAMUDA BAJA. All Rights Reserved.
              </p>
              <p className="mt-1">
                Dikembangkan sebagai media informasi dan komunikasi digital madrasah.
              </p>
            </div>
            <div className="flex items-center gap-5 shrink-0">
              <button
                type="button"
                onClick={() => setLegalModal('privasi')}
                className="hover:text-slate-200 transition-colors"
              >
                Kebijakan Privasi
              </button>
              <button
                type="button"
                onClick={() => setLegalModal('ketentuan')}
                className="hover:text-slate-200 transition-colors"
              >
                Ketentuan Penggunaan
              </button>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noreferrer"
                className="hover:text-slate-200 transition-colors"
              >
                Sitemap XML
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Privacy & Terms Modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="max-w-xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                {legalModal === 'privasi' ? 'Kebijakan Privasi Data' : 'Ketentuan Penggunaan Portal'}
              </h2>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Tutup dialog"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {legalModal === 'privasi' ? (
              <div className="mt-5 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  MTSS Muhammadiyah 2 Banjarmasin (MASAMUDA BAJA) berkomitmen melindungi data pribadi peserta didik, calon pendaftar PMBM, orang tua/wali, serta pendidik sesuai ketentuan perlindungan data pribadi di Indonesia.
                </p>
                <p>
                  <strong>1. Data yang Dilindungi:</strong> Data formulir pendaftaran PMBM (NISN, alamat rumah, nama orang tua, dan nomor WhatsApp), data buku induk siswa, serta pesan kontak disimpan secara terenkripsi di database madrasah dan hanya dapat diakses oleh panitia/administrator berwenang.
                </p>
                <p>
                  <strong>2. Keterbukaan Informasi Publik:</strong> Direktori publik guru dan data statistik rombel tidak pernah menampilkan NIK, alamat tempat tinggal pribadi, maupun informasi sensitif peserta didik.
                </p>
                <p>
                  <strong>3. Pengecekan Status PMBM:</strong> Pencarian status pendaftaran menggunakan kode registrasi unik dan hanya menampilkan inisial pendaftar serta status seleksi tanpa membuka informasi pribadi.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <p>
                  Portal digital ini merupakan sarana resmi informasi, publikasi akademik, layanan unduhan dokumen, dan pendaftaran murid baru MTSS Muhammadiyah 2 Banjarmasin.
                </p>
                <p>
                  <strong>1. Keakuratan Informasi:</strong> Seluruh dokumen profil, identitas NSM/NPSN, daftar pendidik, dan pengumuman bersumber dari administrasi resmi madrasah dan dapat diperbarui sewaktu-waktu melalui Dashboard Administrator.
                </p>
                <p>
                  <strong>2. Penggunaan Formulir Daring:</strong> Pengguna wajib mengisikan data yang benar dan dapat dipertanggungjawabkan pada formulir PMBM maupun layanan pengaduan/aspirasi.
                </p>
                <p>
                  <strong>3. Hak Cipta & Identitas:</strong> Penggunaan logo MTSS Muhammadiyah 2 Banjarmasin serta identitas Persyarikatan Muhammadiyah mengikuti ketentuan resmi lembaga.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Global Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 max-w-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-3.5 rounded-lg shadow-lg text-sm font-medium border border-slate-700 dark:border-slate-200"
        >
          {toast}
        </div>
      )}
    </div>
  );
};
