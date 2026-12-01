import React, { useState } from 'react';
import {
  MapPin,
  Mail,
  MessageCircle,
  Send,
  Instagram,
  Facebook,
  Youtube,
  Share2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useApp } from '../context/AppContext';

export const ContactPage: React.FC = () => {
  const { settings, showToast } = useApp();
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [category, setCategory] = useState<
    'Informasi Umum' | 'PMBM' | 'Kritik & Saran' | 'Pengaduan & Aspirasi' | 'Kerjasama'
  >('Informasi Umum');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot.trim().length > 0) return;
    if (senderName.trim().length < 2 || senderEmail.trim().length < 4 || message.trim().length < 5) {
      return;
    }

    setSending(true);
    const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    try {
      await setDoc(doc(db, 'contactMessages', id), {
        senderName: senderName.trim().slice(0, 120),
        senderEmail: senderEmail.trim().slice(0, 150),
        senderPhone: senderPhone.trim().slice(0, 30),
        category,
        subject: subject.trim().slice(0, 180),
        message: message.trim().slice(0, 3000),
        status: 'unread',
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setSenderName('');
      setSenderEmail('');
      setSenderPhone('');
      setSubject('');
      setMessage('');
      showToast('Pesan Anda telah terkirim ke kotak masuk resmi MTSS Muhammadiyah 2 Banjarmasin.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `contactMessages/${id}`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="py-14 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="pb-8 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#0B4F9E] dark:text-blue-400">
            Hubungi Kami · {settings.brandName}
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
            Kontak & Lokasi Resmi Madrasah
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 max-w-2xl">
            Kami terbuka menerima pertanyaan seputar pendaftaran PMBM, administrasi akademik, kunjungan kelembagaan, serta kritik dan saran membangun.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Contact Details + Social Media */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <MapPin className="w-5 h-5 text-[#0B4F9E] dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Alamat Madrasah
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {settings.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-5 h-5 text-[#0B4F9E] dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Email Resmi
                  </h2>
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-sm text-[#0B4F9E] dark:text-blue-400 hover:underline mt-0.5 inline-block"
                  >
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MessageCircle className="w-5 h-5 text-[#157347] dark:text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    Telepon / WhatsApp Resmi
                  </h2>
                  <p className="text-sm font-mono text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
                    +62 811-514-443
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Jam Pelayanan Tata Usaha: Senin – Sabtu, 07.30 – 13.30 WITA
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#157347] hover:bg-[#115e3a] rounded-lg transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat WhatsApp Resmi</span>
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:border-[#0B4F9E] rounded-lg transition-colors"
              >
                <Mail className="w-4 h-4" />
                <span>Kirim Email</span>
              </a>
            </div>

            <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
                Media Sosial Resmi MASAMUDA BAJA
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-[#0B4F9E] flex items-center gap-2.5 transition-colors"
                >
                  <Instagram className="w-4 h-4 text-[#0B4F9E] dark:text-blue-400" />
                  <span>Instagram · @masamudabaja</span>
                </a>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-[#0B4F9E] flex items-center gap-2.5 transition-colors"
                >
                  <Facebook className="w-4 h-4 text-[#0B4F9E] dark:text-blue-400" />
                  <span>Facebook · MASAMUDA BAJA</span>
                </a>
                <a
                  href={settings.tiktokUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-[#0B4F9E] flex items-center gap-2.5 transition-colors"
                >
                  <Share2 className="w-4 h-4 text-[#0B4F9E] dark:text-blue-400" />
                  <span>TikTok · @masamudabaja</span>
                </a>
                <a
                  href={settings.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-[#0B4F9E] flex items-center gap-2.5 transition-colors"
                >
                  <Youtube className="w-4 h-4 text-[#0B4F9E] dark:text-blue-400" />
                  <span>YouTube · MASAMUDA BAJA</span>
                </a>
              </div>
            </div>
          </div>

          {/* Contact & Feedback Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-4">
                <CheckCircle2 className="w-8 h-8 text-[#157347] dark:text-emerald-400" />
                <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                  Terima Kasih, Pesan Anda Telah Kami Terima
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Pesan Anda telah disimpan di sistem administrasi MTSS Muhammadiyah 2 Banjarmasin dan akan segera ditinjau oleh staf kami.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#0B4F9E] border border-[#0B4F9E] rounded-lg"
                >
                  Kirim Pesan Lainnya
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-5"
              >
                <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
                  <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                    Formulir Kontak, Kritik & Saran
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Kirim pesan langsung ke kotak masuk administrator madrasah.
                  </p>
                </div>

                <input
                  type="text"
                  name="company"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="Nama lengkap pengirim"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Alamat Email *
                    </label>
                    <input
                      type="email"
                      required
                      maxLength={150}
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="email@domain.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Nomor WhatsApp / Telepon
                    </label>
                    <input
                      type="tel"
                      maxLength={30}
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Kategori Pesan *
                    </label>
                    <select
                      value={category}
                      onChange={(e) =>
                        setCategory(
                          e.target.value as
                            | 'Informasi Umum'
                            | 'PMBM'
                            | 'Kritik & Saran'
                            | 'Pengaduan & Aspirasi'
                            | 'Kerjasama'
                        )
                      }
                      className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                    >
                      <option value="Informasi Umum">Informasi Umum</option>
                      <option value="PMBM">Informasi PMBM</option>
                      <option value="Kritik & Saran">Kritik & Saran</option>
                      <option value="Pengaduan & Aspirasi">Pengaduan & Aspirasi</option>
                      <option value="Kerjasama">Kerjasama & Kunjungan</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Subjek Pesan *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={180}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Ringkasan topik pesan Anda"
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Isi Pesan *
                  </label>
                  <textarea
                    required
                    rows={4}
                    maxLength={3000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tuliskan pesan, pertanyaan, kritik, atau saran Anda di sini..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B4F9E]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0B4F9E] hover:bg-[#07366E] disabled:opacity-50 rounded-lg transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>{sending ? 'Mengirim Pesan...' : 'Kirim Pesan Resmi'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Embedded Google Maps */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white">
                Peta Lokasi Madrasah
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Kelayan Timur, Banjarmasin Selatan, Kota Banjarmasin, Kalimantan Selatan 70247
              </p>
            </div>
            <a
              href="https://maps.google.com/?q=MTs+Muhammadiyah+2+Banjarmasin+Kelayan+Timur"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B4F9E] dark:text-blue-400 hover:underline"
            >
              <span>Buka Petunjuk Arah di Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 h-[360px] bg-slate-100 dark:bg-slate-900">
            <iframe
              title="Peta Lokasi MTSS Muhammadiyah 2 Banjarmasin"
              src="https://maps.google.com/maps?q=MTs%20Muhammadiyah%202%20Banjarmasin%20Kelayan%20Timur&t=&z=16&ie=UTF8&iwloc=&output=embed"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </section>
      </div>
    </div>
  );
};
