import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';

export const PrincipalPage: React.FC = () => {
  const { settings, navigate } = useApp();

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
            Pimpinan Lembaga Pendidikan
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            Profil Kepala Madrasah
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            Kepemimpinan pendidikan, pengabdian persyarikatan, dan pesan inspiratif bagi seluruh civitas akademika {settings.brandName}.
          </p>
        </div>

        {/* Main Profile Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Portrait & Official Identity */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 aspect-[3/4]">
              <SafeImage
                src={settings.principalPhotoUrl}
                alt={`Foto Resmi ${settings.principalName}`}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-4">
              <div>
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  {settings.principalName}
                </h2>
                <p className="text-sm text-[#0B4F9E] dark:text-blue-400 font-medium mt-0.5">
                  {settings.principalTitle}
                </p>
              </div>

              <dl className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800 text-sm">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Nomor Baku Muhammadiyah (NBM)</dt>
                  <dd className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    {settings.principalNbm}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Status Kepegawaian</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    Guru Tetap Yayasan (GTY) · Penata Tk. I / III c
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Mulai Bertugas (TMT)</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">16 Juli 2001</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Pendidikan Terakhir</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    S1 Akuntansi STIEI Banjarmasin (1998) & Akta IV FKIP ULM (2002)
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Bidang Studi Diampu</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white">
                    Pendidikan Pancasila (PKn) & Kemuhammadiyahan (KMD)
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Sambutan, Riwayat & Motivasi */}
          <div className="lg:col-span-8 space-y-10">
            <section className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#C69214] dark:text-[#E5B84B]">
                Sambutan Resmi Kepala Madrasah
              </p>
              <blockquote className="py-5 border-y border-slate-200 dark:border-slate-800 font-serif italic text-xl sm:text-2xl text-slate-800 dark:text-slate-100 leading-relaxed">
                “{settings.principalQuote}”
              </blockquote>
              <div className="space-y-4 text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-prose">
                {settings.principalWelcome.split('\n\n').map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
              <div className="pt-4">
                <p className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                  {settings.principalName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Kepala {settings.schoolName} · NBM. {settings.principalNbm}
                </p>
              </div>
            </section>

            <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-5">
              <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Riwayat Pengabdian & Kepemimpinan
              </h2>
              <div className="space-y-4">
                {[
                  {
                    period: '2001 – Sekarang',
                    title: 'Pengabdian & Kepemimpinan di MTSS Muhammadiyah 2 Banjarmasin',
                    desc: 'Mengawal pendirian madrasah sejak angkatan pertama TP 2001/2002, memperjuangkan legalitas Piagam Pendirian (2002), akreditasi peringkat B (2021), hingga meluluskan lebih dari 21 angkatan.',
                  },
                  {
                    period: 'Pendidikan & Pengajaran',
                    title: 'Pendidik PKn & Kemuhammadiyahan (15 JP)',
                    desc: 'Aktif membina langsung nilai kebangsaan, etika kewarganegaraan, dan ideologi Islam berkemajuan Muhammadiyah di ruang kelas VII, VIII, dan IX.',
                  },
                  {
                    period: 'Sinergi Persyarikatan',
                    title: 'Kolaborasi Majelis Dikdasmen PCM Banjarmasin 6 & Masyarakat',
                    desc: 'Menjalin kemitraan erat dengan orang tua, tokoh masyarakat Kelayan Timur, Kementerian Agama Kota Banjarmasin, serta akses bantuan PIP/KIP bagi siswa.',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-5 rounded-xl border border-slate-200 dark:border-slate-800"
                  >
                    <p className="font-mono text-xs font-semibold text-[#0B4F9E] dark:text-blue-400">
                      {item.period}
                    </p>
                    <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white mt-1">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="p-6 sm:p-8 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                Pesan & Motivasi Pendidikan bagi Peserta Didik
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                “Jangan pernah merasa kecil karena keterbatasan. Setiap anak memiliki cahaya kecerdasan dan potensi kebaikan yang dianugerahkan Allah SWT. Jagalah shalat lima waktu, hormatilah kedua orang tua dan guru, tekunilah ilmu pengetahuan serta teknologi dengan jujur, maka masa depan yang gemilang akan terbuka luas bagi kalian.”
              </p>
              <div className="pt-2 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={() => navigate('guru')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline"
                >
                  <span>Kenali Dewan Guru & Tendik</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};
