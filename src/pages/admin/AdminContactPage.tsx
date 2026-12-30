import { useEffect, useState, type FormEvent } from 'react';
import { Trash2, Save, MessageCircle, Mail } from 'lucide-react';
import {
  deleteAdminMessage,
  fetchAdminMessages,
  fetchAdminSettings,
  updateAdminMessage,
  updateAdminSettings,
} from '../../services/api';
import type { ContactMessage, MessageStatus, SiteSettings } from '../../types';
import { buildWhatsAppUrl, formatShortDate } from '../../lib/format';
import { useToast } from '../../hooks/useToast';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { ImageUploadField } from '../../components/common/ImageUploadField';

const STATUS_LABELS: Record<MessageStatus, string> = {
  unread: 'Belum Dibaca',
  read: 'Dibaca',
  replied: 'Sudah Dibalas',
  archived: 'Diarsipkan',
};

export function AdminContactPage() {
  const [tab, setTab] = useState<'messages' | 'settings'>('messages');
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessage | null>(null);
  const [deleting, setDeleting] = useState(false);
  const { showSuccess, showError } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [msgs, set] = await Promise.all([fetchAdminMessages(), fetchAdminSettings()]);
      setMessages(msgs);
      setSettings(set);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memuat data kontak.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (msg: ContactMessage, status: MessageStatus) => {
    try {
      const updated = await updateAdminMessage(msg.id, { status, adminNote: msg.adminNote });
      setMessages((prev) => prev.map((m) => (m.id === msg.id ? updated : m)));
      showSuccess('Status pesan diperbarui.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memperbarui status.');
    }
  };

  const handleDeleteMsg = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminMessage(deleteTarget.id);
      setMessages((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
      showSuccess('Pesan berhasil dihapus.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menghapus pesan.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSavingSettings(true);
    try {
      const updated = await updateAdminSettings(settings as unknown as Record<string, unknown>);
      setSettings(updated);
      showSuccess('Pengaturan kontak, media sosial, dan beranda berhasil disimpan.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.');
    } finally {
      setSavingSettings(false);
    }
  };

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  return (
    <div className="space-y-6">
      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EDE5D3]/60 border border-[#E2DDD0]">
        <button
          type="button"
          onClick={() => setTab('messages')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
            tab === 'messages'
              ? 'bg-white text-[#244B35] shadow-sm'
              : 'text-[#525E52] hover:text-[#202820]'
          }`}
        >
          Pesan Masuk ({messages.length}
          {unreadCount > 0 ? ` · ${unreadCount} baru` : ''})
        </button>
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
            tab === 'settings'
              ? 'bg-white text-[#244B35] shadow-sm'
              : 'text-[#525E52] hover:text-[#202820]'
          }`}
        >
          Kontak, Medsos & Beranda
        </button>
      </div>

      {loading && <div className="h-72 rounded-xl bg-white border border-[#E2DDD0] animate-pulse" />}

      {!loading && tab === 'messages' && (
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="bg-white rounded-xl border border-dashed border-[#E2DDD0] p-12 text-center text-sm text-[#525E52]">
              Belum ada pesan dari pengunjung website.
            </div>
          ) : (
            messages.map((msg) => (
              <article
                key={msg.id}
                className="bg-white rounded-xl border border-[#E2DDD0] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525E52] tabular-nums">
                      <span
                        className={
                          msg.status === 'unread' ? 'font-semibold text-[#244B35]' : ''
                        }
                      >
                        {STATUS_LABELS[msg.status]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(msg.createdAt)}</span>
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#202820]">{msg.subject}</h3>
                    <p className="text-xs text-[#525E52] mt-0.5">
                      {msg.senderName} · {msg.senderEmail}
                      {msg.senderPhone ? ` · ${msg.senderPhone}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={msg.status}
                      onChange={(e) => handleStatusChange(msg, e.target.value as MessageStatus)}
                      className="px-3 py-1.5 rounded-lg border border-[#E2DDD0] text-xs bg-white font-medium text-[#202820]"
                    >
                      <option value="unread">Belum Dibaca</option>
                      <option value="read">Dibaca</option>
                      <option value="replied">Sudah Dibalas</option>
                      <option value="archived">Diarsipkan</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(msg)}
                      aria-label="Hapus pesan"
                      className="p-2 rounded-lg text-[#9F2B2B] hover:bg-[#FFF5F5]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[#202820] leading-relaxed whitespace-pre-line">
                  {msg.message}
                </p>

                <div className="pt-3 border-t border-[#E2DDD0]/70 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${msg.senderEmail}?subject=${encodeURIComponent(`Re: ${msg.subject}`)}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E2DDD0] text-xs font-medium text-[#202820] hover:bg-[#F7F3EA]"
                  >
                    <Mail className="w-3.5 h-3.5" /> Balas Email
                  </a>
                  {msg.senderPhone && (
                    <a
                      href={buildWhatsAppUrl(
                        msg.senderPhone,
                        `Halo ${msg.senderName}, terima kasih telah menghubungi Desa Wisata Nusantara mengenai "${msg.subject}".`,
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#244B35] text-xs font-medium text-[#244B35] hover:bg-[#F7F3EA]"
                    >
                      <MessageCircle className="w-3.5 h-3.5" /> Balas WhatsApp
                    </a>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      )}

      {!loading && tab === 'settings' && settings && (
        <form onSubmit={handleSaveSettings} className="space-y-6">
          <div className="bg-white rounded-xl border border-[#E2DDD0] p-6 space-y-5">
            <h2 className="font-sans text-base font-semibold text-[#202820]">Kontak Resmi</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Nomor WhatsApp (kode negara)</label>
                <input
                  required
                  value={settings.whatsappNumber}
                  onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                  placeholder="6281234567890"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Nomor Telepon Tampilan</label>
                <input
                  required
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Email Resmi</label>
                <input
                  type="email"
                  required
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Jam Layanan</label>
                <input
                  required
                  value={settings.operatingHours}
                  onChange={(e) => setSettings({ ...settings, operatingHours: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E2DDD0] p-6 space-y-5">
            <h2 className="font-sans text-base font-semibold text-[#202820]">Media Sosial</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Instagram URL</label>
                <input
                  value={settings.instagramUrl}
                  onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Facebook URL</label>
                <input
                  value={settings.facebookUrl}
                  onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">TikTok URL</label>
                <input
                  value={settings.tiktokUrl}
                  onChange={(e) => setSettings({ ...settings, tiktokUrl: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">YouTube URL</label>
                <input
                  value={settings.youtubeUrl}
                  onChange={(e) => setSettings({ ...settings, youtubeUrl: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[#E2DDD0] p-6 space-y-5">
            <h2 className="font-sans text-base font-semibold text-[#202820]">
              Banner Hero Beranda
            </h2>
            <ImageUploadField
              label="Foto Hero Beranda"
              value={settings.heroImageUrl}
              onChange={(url) => setSettings({ ...settings, heroImageUrl: url })}
            />
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">Judul Hero</label>
              <input
                required
                value={settings.heroTitle}
                onChange={(e) => setSettings({ ...settings, heroTitle: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium">Deskripsi Hero</label>
              <textarea
                rows={2}
                required
                value={settings.heroSubtitle}
                onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingSettings}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{savingSettings ? 'Menyimpan...' : 'Simpan Semua Pengaturan'}</span>
            </button>
          </div>
        </form>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Pesan"
        description={`Hapus pesan dari "${deleteTarget?.senderName}"?`}
        loading={deleting}
        onConfirm={handleDeleteMsg}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
