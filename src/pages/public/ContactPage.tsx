import { useEffect, useState, type FormEvent } from 'react';
import { Mail, MessageCircle, MapPin, Send, ExternalLink, CheckCircle2 } from 'lucide-react';
import { fetchSettings, submitContactMessage } from '../../services/api';
import type { SiteSettings } from '../../types';
import { buildWhatsAppUrl, safeExternalHref } from '../../lib/format';
import { useToast } from '../../hooks/useToast';

export function ContactPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [form, setForm] = useState({
    senderName: '',
    senderEmail: '',
    senderPhone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { showSuccess, showError } = useToast();

  useEffect(() => {
    fetchSettings()
      .then(setSettings)
      .catch(() => undefined);
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await submitContactMessage(form);
      setSubmitted(true);
      setForm({
        senderName: '',
        senderEmail: '',
        senderPhone: '',
        subject: '',
        message: '',
      });
      showSuccess('Pesan Anda berhasil terkirim. Tim desa akan segera menghubungi Anda.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal mengirim pesan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#F7F3EA] border-b border-[#E2DDD0]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-3">
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[#202820]">
            Hubungi Kami
          </h1>
          <p className="text-sm sm:text-base text-[#525E52] max-w-2xl">
            Punya pertanyaan seputar reservasi glamping, kunjungan rombongan, atau fasilitas desa? Kirimkan pesan melalui formulir atau kanal resmi berikut.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Form */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl border border-[#E2DDD0] p-6 sm:p-8">
            <h2 className="text-2xl font-semibold text-[#202820] mb-6">Kirim Pesan Pengunjung</h2>

            {submitted ? (
              <div className="py-10 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-[#244B35] mx-auto" />
                <h3 className="text-xl font-semibold text-[#202820]">
                  Terima Kasih, Pesan Anda Telah Diterima
                </h3>
                <p className="text-sm text-[#525E52] max-w-md mx-auto">
                  Pesan Anda tersimpan di sistem pengelola Desa Wisata Nusantara dan akan segera dibalas melalui email atau WhatsApp.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626]"
                >
                  Kirim Pesan Lain
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="senderName" className="block text-sm font-medium text-[#202820]">
                      Nama Lengkap
                    </label>
                    <input
                      id="senderName"
                      type="text"
                      required
                      minLength={2}
                      value={form.senderName}
                      onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                      placeholder="Contoh: Budi Santoso"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm focus:outline-none focus:ring-2 focus:ring-[#244B35]/20 focus:border-[#244B35]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="senderEmail" className="block text-sm font-medium text-[#202820]">
                      Alamat Email
                    </label>
                    <input
                      id="senderEmail"
                      type="email"
                      required
                      value={form.senderEmail}
                      onChange={(e) => setForm({ ...form, senderEmail: e.target.value })}
                      placeholder="nama@email.com"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm focus:outline-none focus:ring-2 focus:ring-[#244B35]/20 focus:border-[#244B35]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="senderPhone" className="block text-sm font-medium text-[#202820]">
                      Nomor WhatsApp (Opsional)
                    </label>
                    <input
                      id="senderPhone"
                      type="tel"
                      value={form.senderPhone}
                      onChange={(e) => setForm({ ...form, senderPhone: e.target.value })}
                      placeholder="0812xxxxxxxx"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm focus:outline-none focus:ring-2 focus:ring-[#244B35]/20 focus:border-[#244B35]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="subject" className="block text-sm font-medium text-[#202820]">
                      Subjek Pesan
                    </label>
                    <input
                      id="subject"
                      type="text"
                      required
                      minLength={3}
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="Informasi paket wisata"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm focus:outline-none focus:ring-2 focus:ring-[#244B35]/20 focus:border-[#244B35]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="message" className="block text-sm font-medium text-[#202820]">
                    Pesan Anda
                  </label>
                  <textarea
                    id="message"
                    required
                    minLength={10}
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="Tuliskan pertanyaan, rencana tanggal kunjungan, atau jumlah peserta..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#E2DDD0] text-sm focus:outline-none focus:ring-2 focus:ring-[#244B35]/20 focus:border-[#244B35]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Mengirim Pesan...' : 'Kirim Pesan'}</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Channels */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#F7F3EA] rounded-2xl border border-[#E2DDD0] p-6 sm:p-8 space-y-5">
            <h2 className="text-xl font-semibold text-[#202820]">Kanal Kontak Resmi</h2>

            <div className="space-y-4 text-sm">
              <a
                href={buildWhatsAppUrl(
                  settings?.whatsappNumber || '6281234567890',
                  'Halo Desa Wisata Nusantara, saya ingin informasi wisata.',
                )}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-[#E2DDD0] hover:border-[#244B35] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-5 h-5 text-[#244B35]" />
                  <div>
                    <p className="font-medium text-[#202820]">WhatsApp</p>
                    <p className="text-xs text-[#525E52] tabular-nums">
                      {settings?.phone || '+62 812-3456-7890'}
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#525E52]" />
              </a>

              <a
                href={`mailto:${settings?.email || 'halo@desawisatanusantara.id'}`}
                className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-[#E2DDD0] hover:border-[#244B35] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#244B35]" />
                  <div>
                    <p className="font-medium text-[#202820]">Email</p>
                    <p className="text-xs text-[#525E52]">
                      {settings?.email || 'halo@desawisatanusantara.id'}
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#525E52]" />
              </a>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-[#E2DDD0]">
                <MapPin className="w-5 h-5 text-[#244B35] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#202820]">Alamat</p>
                  <p className="text-xs text-[#525E52] leading-relaxed">
                    {settings?.address ||
                      'Jl. Raya Lembah Hijau No. 18, Desa Nusantara, Bogor'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E2DDD0] p-6 sm:p-8 space-y-4">
            <h2 className="text-lg font-semibold text-[#202820]">Ikuti Media Sosial</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              {settings?.instagramUrl && (
                <a
                  href={safeExternalHref(settings.instagramUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-lg bg-[#F7F3EA] text-center font-medium text-[#202820] hover:bg-[#EDE5D3] transition-colors"
                >
                  Instagram
                </a>
              )}
              {settings?.facebookUrl && (
                <a
                  href={safeExternalHref(settings.facebookUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-lg bg-[#F7F3EA] text-center font-medium text-[#202820] hover:bg-[#EDE5D3] transition-colors"
                >
                  Facebook
                </a>
              )}
              {settings?.tiktokUrl && (
                <a
                  href={safeExternalHref(settings.tiktokUrl)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-lg bg-[#F7F3EA] text-center font-medium text-[#202820] hover:bg-[#EDE5D3] transition-colors"
                >
                  TikTok
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
