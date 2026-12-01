import React, { useState } from 'react';
import { FileDown, Printer, Building2, CheckCircle2, Compass, Palette } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FACILITIES_PHYSICAL_16,
  LOGO_PHILOSOPHY,
  OFFICIAL_ASSETS,
} from '../data/initialData';
import { SafeImage } from '../components/SafeImage';

type ProfileTab = 'sejarah' | 'identitas' | 'struktur' | 'sarpras' | 'akreditasi';

export const ProfilePage: React.FC = () => {
  const { settings, documents, navigate } = useApp();
  const [activeTab, setActiveTab] = useState<ProfileTab>('sejarah');

  const tabs: { id: ProfileTab; label: string }[] = [
    { id: 'sejarah', label: 'Sejarah Madrasah' },
    { id: 'identitas', label: 'Identitas Madrasah' },
    { id: 'struktur', label: 'Struktur Organisasi' },
    { id: 'sarpras', label: 'Sarana & Prasarana' },
    { id: 'akreditasi', label: 'Akreditasi & Legalitas' },
  ];

  const identityRows = [
    ['Nama Lembaga', settings.schoolName],
    ['Nama Branding', settings.brandName],
    ['Nomor Statistik Madrasah (NSM)', '121263710023'],
    ['Nomor Pokok Sekolah Nasional (NPSN)', '30315485'],
    ['Nomor Simpatika', '30304298'],
    ['Jenjang Pendidikan', 'Madrasah Tsanawiyah (MTs)'],
    ['Status Madrasah', 'Swasta'],
    ['Akreditasi Terbaru', 'Peringkat B · No. Sertifikat 031/BSANP/K/SK/2026'],
    ['Naungan Pemerintah', 'Kementerian Agama Republik Indonesia'],
    ['Penyelenggara / Organisasi', 'Persyarikatan Muhammadiyah · Majelis Dikdasmen PCM Banjarmasin 6'],
    ['SK Pendirian', 'No. D/W.o/MTs/05/2002 (9 September 2002) · Piagam Kanwil Depag Kalsel No. W.o/6-d/PP.00.6/827/2002'],
    ['SK Izin Operasional', 'No. 493 Tahun 2016 (Tanggal 29 Agustus 2016)'],
    ['Tanggal Diresmikan', '24 Februari 2001 (Musda Muhammadiyah ke-9 se-Kota Banjarmasin)'],
    ['Luas Lahan & Bangunan', '2.781 m² Bersertifikat (Bangunan 1.581 m² · Halaman & Lapangan 1.200 m²)'],
    ['Kepala Madrasah', `${settings.principalName} (NBM. ${settings.principalNbm})`],
    ['Alamat Lengkap', settings.address],
    ['Email Resmi', settings.email],
    ['Telepon / WhatsApp Resmi', '+62 811-514-443'],
  ];

  const legalDocs = documents.filter(
    (d) =>
      d.category.toLowerCase().includes('akreditasi') ||
      d.category.toLowerCase().includes('kepegawaian') ||
      d.category.toLowerCase().includes('kurikulum')
  );

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Page Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
              Profil Resmi Lembaga · NSM 121263710023 · NPSN 30315485
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
              Profil MTSS Muhammadiyah 2 Banjarmasin
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Mengenal sejarah pendirian sejak 2001, identitas kelembagaan, struktur organisasi, sarana prasarana, serta akreditasi resmi MASAMUDA BAJA.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-[#0B4F9E] rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Profil</span>
            </button>
            <a
              href={OFFICIAL_ASSETS.pdfProfil}
              download
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg transition-colors whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" />
              <span>Unduh PDF Profil</span>
            </a>
          </div>
        </div>

        {/* Sub-Navigation Filter Bar */}
        <div className="mt-8 flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg overflow-x-auto no-print">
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

        {/* Tab 1: Sejarah Madrasah */}
        {activeTab === 'sejarah' && (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8 space-y-6 text-slate-700 dark:text-slate-300 leading-relaxed max-w-prose">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Latar Belakang & Perjalanan Sejarah Sejak 2001
              </h2>
              <p className="first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#0B4F9E] dark:first-letter:text-blue-400">
                Sebagai lembaga pendidikan Islam di bawah naungan Persyarikatan Muhammadiyah—khususnya Pimpinan Cabang Muhammadiyah (PCM) Banjarmasin 6 / Gang Baja—MTSS Muhammadiyah 2 Kelayan Timur Kota Banjarmasin hadir untuk turut serta mencerdaskan kehidupan bangsa dan mendukung penuh Program Wajib Belajar Pendidikan Dasar dan Menengah.
              </p>
              <p>
                Madrasah ini resmi diresmikan pada tanggal <strong>24 Februari 2001</strong> bertepatan dengan Musyawarah Daerah (Musda) Muhammadiyah ke-9 se-Kota Banjarmasin yang diselenggarakan langsung di komplek perguruan Muhammadiyah Gang Baja, Kelayan Timur. Memasuki Tahun Pelajaran <strong>2001/2002</strong>, MTSS Muhammadiyah 2 Banjarmasin mulai membuka penerimaan peserta didik angkatan pertama.
              </p>
              <p>
                Legalitas pendirian madrasah diperkuat dengan diterbitkannya Piagam Pendirian Madrasah Swasta berdasarkan <strong>Keputusan Kepala Kantor Wilayah Departemen Agama Provinsi Kalimantan Selatan Nomor: W.o/6-d/PP.00.6/827/2002</strong> tanggal 9 September 2002 dengan Nomor Statistik Madrasah (NSM) <strong>121263710023</strong>.
              </p>
              <p>
                Di Kota Banjarmasin, hanya terdapat tiga Madrasah Tsanawiyah di bawah Persyarikatan Muhammadiyah. MTSS Muhammadiyah 2 Kelayan Timur merupakan MTs Muhammadiyah kedua setelah MTs Muhammadiyah 1 (Jl. S. Parman), bersama MTs Muhammadiyah 3 Al-Furqan (Jl. Cemara Ujung Kuin Utara).
              </p>
              <p>
                Di bawah kepemimpinan Kepala Madrasah <strong>Mulhan, S.E.</strong> bersama dewan guru yang berdedikasi sejak 2001 hingga sekarang, MTSS Muhammadiyah 2 Banjarmasin telah meluluskan lebih dari <strong>21 angkatan</strong> alumni serta menorehkan berbagai prestasi di bidang akademik (Juara I Olympicad Ahmad Dahlan se-Kalsel), kepanduan Pramuka dan Hizbul Wathan, seni Islami, dan dakwah pelajar.
              </p>
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                <SafeImage
                  src={OFFICIAL_ASSETS.campusHero}
                  alt="Komplek Perguruan MTSS Muhammadiyah 2 Banjarmasin"
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="p-4 bg-slate-50 dark:bg-slate-900">
                  <p className="text-xs font-serif italic text-slate-600 dark:text-slate-400">
                    Lingkungan pendidikan MTSS Muhammadiyah 2 Banjarmasin di Kelayan Timur, Banjarmasin Selatan.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 space-y-4">
                <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                  Linimasa Singkat
                </h3>
                <ol className="space-y-4 text-sm">
                  {[
                    { year: '24 Feb 2001', text: 'Peresmian madrasah pada Musda Muhammadiyah ke-9 se-Kota Banjarmasin.' },
                    { year: 'Juli 2001', text: 'Mulai operasional Tahun Pelajaran 2001/2002 dan pengabdian Kepala Madrasah Mulhan, S.E.' },
                    { year: '9 Sept 2002', text: 'Terbit Piagam Pendirian Madrasah Swasta dari Kanwil Depag Provinsi Kalimantan Selatan.' },
                    { year: '2003 – 2018', text: 'Meraih 20+ trofi kejuaraan tingkat Kota Banjarmasin hingga Provinsi Kalimantan Selatan.' },
                    { year: '8 Des 2021', text: 'Memperoleh peringkat Akreditasi B sebagai bentuk pengakuan mutu pendidikan madrasah.' },
                    { year: '2025 – 2026', text: 'Transformasi Kurikulum Merdeka, penguatan Tahfidz, dan digitalisasi layanan MASAMUDA BAJA.' },
                  ].map((item) => (
                    <li key={item.year} className="flex gap-4">
                      <span className="font-mono text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 w-24 shrink-0 tabular-nums pt-0.5">
                        {item.year}
                      </span>
                      <span className="text-slate-600 dark:text-slate-300 leading-snug">{item.text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        )}

        {/* Tab 2: Identitas Madrasah */}
        {activeTab === 'identitas' && (
          <div className="mt-12 space-y-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8">
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-6">
                  Data Identitas Resmi Lembaga
                </h2>
                <dl className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                  {identityRows.map(([label, val]) => (
                    <div
                      key={label}
                      className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4"
                    >
                      <dt className="sm:col-span-5 text-sm font-medium text-slate-500 dark:text-slate-400">
                        {label}
                      </dt>
                      <dd className="sm:col-span-7 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {val}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="lg:col-span-4 space-y-6">
                <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 text-center space-y-4">
                  <img
                    src={OFFICIAL_ASSETS.logo}
                    alt="Logo Resmi MTSS Muhammadiyah 2 Banjarmasin"
                    className="w-32 h-32 mx-auto object-contain bg-white p-2 rounded-lg"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                      Lambang Resmi Madrasah
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                      Identitas visual resmi MTSS Muhammadiyah 2 Banjarmasin sebagaimana ditetapkan dalam dokumen KSP 2026.
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3 text-left">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-sm shrink-0 bg-[#056EC1]" />
                        <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">#056EC1</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        Biru · RGB(5, 110, 193) · Keteduhan &amp; ketenangan
                      </p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-sm shrink-0 bg-[#EBB409]" />
                        <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">#EBB409</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                        Emas · RGB(235, 180, 9) · Kejayaan &amp; kemegahan
                      </p>
                    </div>
                  </div>
                </div>
                <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                  <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white">
                    Naungan &amp; Afiliasi
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    MTSS Muhammadiyah 2 Banjarmasin bernaung di bawah Kementerian Agama RI serta Majelis Pendidikan Dasar dan Menengah (Dikdasmen) Pimpinan Cabang Muhammadiyah Banjarmasin 6.
                  </p>
                </div>
              </div>
            </div>

            {/* Filosofi Logo & Karakteristik Geografis KSP 2026 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-slate-200 dark:border-slate-800">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                  <Palette className="w-4 h-4" />
                  <span>Makna Filosofis Lambang Madrasah (KSP 2026)</span>
                </div>
                <h3 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Enam Elemen Simbolik Logo MASAMUDA BAJA
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {LOGO_PHILOSOPHY.map((item) => (
                    <div
                      key={item.element}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                    >
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{item.element}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                        {item.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400">
                  <Compass className="w-4 h-4" />
                  <span>Karakteristik Geografis &amp; Sosial</span>
                </div>
                <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  <h3 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                    Kota Seribu Sungai &amp; Living Laboratory
                  </h3>
                  <p>
                    Terletak di dataran rendah Kota Banjarmasin (ketinggian <strong>0–3 mdpl</strong>) beriklim tropis basah di dekat jaringan sungai dan kanal, lingkungan madrasah dikelilingi vegetasi lahan basah serta rawa seperti pohon galam dan tanaman air.
                  </p>
                  <p>
                    Keunikan bentang alam tersebut dimanfaatkan sebagai <strong>living laboratory</strong> bagi pembelajaran IPA, IPS, dan program Eco Madrasah melalui observasi ekosistem sungai serta konservasi lingkungan lahan basah.
                  </p>
                  <p>
                    Berada di kawasan pemukiman padat yang strategis, multikultural, dan religius di Kelayan Timur, madrasah membangun kemitraan erat dengan masyarakat, orang tua, dan Persyarikatan Muhammadiyah.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Struktur Organisasi */}
        {activeTab === 'struktur' && (
          <div className="mt-12 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                  Struktur Organisasi Madrasah
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Susunan kepemimpinan, koordinator bidang, wali kelas, dan organisasi siswa (dapat diperbarui melalui Dashboard CMS).
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('guru')}
                className="text-sm font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline whitespace-nowrap"
              >
                Lihat Direktori Guru Lengkap →
              </button>
            </div>

            {(['pimpinan', 'struktural', 'wali_kelas', 'organisasi'] as const).map((tier) => {
              const tierLabels: Record<string, string> = {
                pimpinan: '01. Penyelenggara, Komite & Pimpinan Madrasah',
                struktural: '02. Wakil Kepala Madrasah, Tata Usaha & Koordinator Bidang',
                wali_kelas: '03. Wali Kelas & Pembina',
                organisasi: '04. Organisasi Siswa & Peserta Didik',
              };
              const nodes = settings.orgStructure.filter((n) => n.level === tier);
              if (nodes.length === 0) return null;

              return (
                <div key={tier} className="space-y-4">
                  <h3 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {tierLabels[tier]}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {nodes.map((node, idx) => (
                      <div
                        key={`${node.role}-${idx}`}
                        className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                      >
                        <p className="text-xs font-semibold text-[#0B4F9E] dark:text-blue-400">
                          {node.role}
                        </p>
                        <p className="font-serif text-lg font-bold text-slate-900 dark:text-white mt-1">
                          {node.name}
                        </p>
                        {node.note && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                            {node.note}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            <div className="pt-6 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-4">
                Lampiran Bagan Struktur dari Dokumen Profil Resmi
              </p>
              <div className="max-w-3xl rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white">
                <SafeImage
                  src={OFFICIAL_ASSETS.orgChart}
                  alt="Bagan Struktur Organisasi MTs Muhammadiyah 2 Banjarmasin"
                  className="w-full h-auto object-contain"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Sarana dan Prasarana */}
        {activeTab === 'sarpras' && (
          <div className="mt-12 space-y-10">
            {/* Ringkasan Luas Lahan & Bangunan Resmi KSP 2026 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                  Total Luas Lahan
                </p>
                <p className="font-serif text-3xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                  2.781 m²
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Status kepemilikan: Sudah bersertifikat
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400">
                  Luas Bangunan
                </p>
                <p className="font-serif text-3xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                  1.581 m²
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Ruang belajar, mushalla, aula &amp; fasilitas
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#C69214] dark:text-[#E5B84B]">
                  Halaman &amp; Lapangan
                </p>
                <p className="font-serif text-3xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                  1.200 m²
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Area upacara, olahraga &amp; latihan HW
                </p>
              </div>
              <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                  Fasilitas Fisik Resmi
                </p>
                <p className="font-serif text-3xl font-bold text-slate-900 dark:text-white mt-1.5 tabular-nums">
                  16 Jenis
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Tercatat pada dokumen KSP 2026
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { img: OFFICIAL_ASSETS.classroom, caption: 'Ruang Kelas Pembelajaran Aktif (3 Rombel)' },
                { img: OFFICIAL_ASSETS.mushala, caption: 'Mushalla & Pusat Pembinaan Ibadah' },
                { img: OFFICIAL_ASSETS.library, caption: 'Perpustakaan & Pojok Literasi Digital' },
              ].map((photo) => (
                <figure key={photo.caption}>
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                    <SafeImage src={photo.img} alt={photo.caption} className="w-full h-full object-cover" />
                  </div>
                  <figcaption className="text-xs font-serif italic text-slate-500 dark:text-slate-400 mt-2">
                    {photo.caption}
                  </figcaption>
                </figure>
              ))}
            </div>

            {/* Tabel 16 Bangunan Fisik Resmi */}
            <div className="space-y-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Inventaris 16 Bangunan &amp; Ruang Fisik Madrasah (KSP 2026)
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Rincian jumlah ruang belajar, fasilitas penunjang ibadah, organisasi siswa, sanitasi, keamanan, dan kantin komplek perguruan.
                </p>
              </div>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      <th className="py-3.5 px-4 font-semibold w-12">No</th>
                      <th className="py-3.5 px-4 font-semibold">Nama Ruang / Fasilitas</th>
                      <th className="py-3.5 px-4 font-semibold text-right">Jumlah</th>
                      <th className="py-3.5 px-4 font-semibold">Status</th>
                      <th className="py-3.5 px-4 font-semibold">Fungsi &amp; Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {FACILITIES_PHYSICAL_16.map((fac, idx) => (
                      <tr
                        key={fac.name}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono text-xs text-slate-400 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                          <span className="inline-flex items-center gap-2">
                            <Building2 className="w-4 h-4 text-[#0B4F9E] dark:text-blue-400 shrink-0" />
                            <span>{fac.name}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                          {fac.qty} unit
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-[#157347] dark:text-emerald-400 whitespace-nowrap">
                          {fac.status}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          {fac.desc}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-2">
                Skala Prioritas Pengembangan Sarana &amp; Prasarana
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                Dalam rangka penguatan pembelajaran berbasis riset, literasi, dan teknologi informasi, madrasah menetapkan prioritas pengembangan fasilitas berikut:
              </p>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-700 dark:text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C69214] shrink-0" />
                  <span>01. Pembangunan &amp; Perlengkapan Laboratorium Komputer</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C69214] shrink-0" />
                  <span>02. Pembangunan Laboratorium IPA</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C69214] shrink-0" />
                  <span>03. Perluasan Ruang Perpustakaan &amp; Literasi</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#C69214] shrink-0" />
                  <span>04. Pengadaan Pendingin Ruangan (AC) Ruang Guru, TU &amp; Kepala Madrasah</span>
                </li>
              </ol>
            </div>
          </div>
        )}

        {/* Tab 5: Akreditasi & Legalitas */}
        {activeTab === 'akreditasi' && (
          <div className="mt-12 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#C69214] dark:text-[#E5B84B]">
                  Status Akreditasi Terbaru
                </p>
                <p className="font-serif text-4xl font-bold text-slate-900 dark:text-white mt-2">
                  Peringkat B
                </p>
                <p className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200 mt-2">
                  No. Sertifikat: 031/BSANP/K/SK/2026
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5">
                  Pengakuan standar mutu pendidikan nasional sesuai dokumen KSP 2026.
                </p>
              </div>
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
                  SK Pendirian &amp; Izin Operasional
                </p>
                <p className="font-mono text-xs font-semibold text-slate-900 dark:text-white mt-2">
                  Pendirian: D/W.o/MTs/05/2002 (9 Sept 2002)
                </p>
                <p className="font-mono text-xs font-semibold text-slate-900 dark:text-white mt-1">
                  Operasional: 493 Tahun 2016 (29 Agu 2016)
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                  Piagam Kanwil Depag Prov. Kalsel No. W.o/6-d/PP.00.6/827/2002.
                </p>
              </div>
              <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#157347] dark:text-emerald-400">
                  Identitas Statistik Nasional
                </p>
                <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white mt-2 tabular-nums">
                  NSM: 121263710023
                </p>
                <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white mt-1 tabular-nums">
                  NPSN: 30315485
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  No. Simpatika: 30304298 · Luas Lahan Bersertifikat: 2.781 m²
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Arsip Dokumen Kelembagaan (PDF Resmi)
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className="text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline no-print"
                >
                  Unggah Dokumen Baru via CMS →
                </button>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                {legalDocs.map((docItem) => (
                  <div
                    key={docItem.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {docItem.category} · {docItem.fileType} · TP {docItem.academicYear}
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                        {docItem.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                        {docItem.description}
                      </p>
                    </div>
                    <a
                      href={docItem.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] rounded-lg whitespace-nowrap shrink-0 self-start sm:self-center"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>Lihat / Unduh {docItem.fileType}</span>
                    </a>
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
