import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, LogOut, Save, Plus } from 'lucide-react';
import { useVisitorAuth } from '../../hooks/useVisitorAuth';
import { useToast } from '../../hooks/useToast';
import { fetchUserTransactions, updateVisitorProfile } from '../../services/api';
import { formatRupiah, formatShortDate } from '../../lib/format';
import type { Transaction, TransactionStatus } from '../../types';

const STATUS_LABEL: Record<TransactionStatus, string> = {
  pending: 'Menunggu Bayar',
  waiting_verification: 'Verifikasi Admin',
  paid: 'Lunas',
  cancelled: 'Dibatalkan',
};

export function UserAccountPage() {
  const { visitor, loading: authLoading, signOut, setVisitor } = useVisitorAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!visitor) {
      navigate('/masuk?next=/akun', { replace: true });
      return;
    }
    setFullName(visitor.fullName);
    setPhone(visitor.phone);
    fetchUserTransactions()
      .then(setTransactions)
      .catch((err) => showError(err instanceof Error ? err.message : 'Gagal memuat pesanan.'))
      .finally(() => setLoading(false));
  }, [visitor, authLoading, navigate]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await updateVisitorProfile({ fullName, phone });
      setVisitor(updated);
      showSuccess('Profil akun berhasil diperbarui.');
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memperbarui profil.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  if (authLoading || !visitor) {
    return (
      <div className="max-w-5xl mx-auto px-5 py-16">
        <div className="h-64 rounded-2xl bg-[#F7F3EA] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#F7F3EA] border-b border-[#E2DDD0]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#244B35]">Akun Pengunjung</p>
            <h1 className="text-3xl font-semibold text-[#202820] mt-1">{visitor.fullName}</h1>
            <p className="text-sm text-[#525E52] mt-0.5">{visitor.email}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/pesan"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] whitespace-nowrap"
            >
              <Plus className="w-4 h-4" /> Pesan Tiket
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2DDD0] bg-white text-sm font-medium text-[#9F2B2B] hover:bg-[#FFF5F5] whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-4 rounded-2xl border border-[#E2DDD0] p-6 space-y-4"
        >
          <h2 className="font-sans text-base font-semibold text-[#202820]">Data Profil</h2>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Nama Lengkap</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Nomor WhatsApp</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Profil'}</span>
          </button>
        </form>

        <div className="lg:col-span-8 space-y-4">
          <h2 className="font-sans text-lg font-semibold text-[#202820]">
            Riwayat Transaksi Tiket ({transactions.length})
          </h2>

          {loading ? (
            <div className="h-40 rounded-2xl bg-[#F7F3EA] animate-pulse" />
          ) : transactions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E2DDD0] p-12 text-center space-y-3">
              <p className="text-sm text-[#525E52]">Anda belum memiliki pesanan tiket.</p>
              <Link
                to="/pesan"
                className="inline-flex px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium"
              >
                Pesan Tiket Pertama
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((trx) => (
                <Link
                  key={trx.id}
                  to={`/pesanan/${trx.invoiceCode}`}
                  className="block rounded-2xl border border-[#E2DDD0] p-5 hover:border-[#244B35] transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#525E52] font-mono tabular-nums">
                        {trx.invoiceCode} · {formatShortDate(trx.createdAt)} ·{' '}
                        <span
                          className={
                            trx.status === 'paid'
                              ? 'text-[#244B35] font-semibold font-sans'
                              : trx.status === 'cancelled'
                                ? 'text-[#9F2B2B] font-semibold font-sans'
                                : 'text-[#8B6A2B] font-semibold font-sans'
                          }
                        >
                          {STATUS_LABEL[trx.status]}
                        </span>
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#202820]">
                        {trx.destinationName}
                      </h3>
                      <p className="text-xs text-[#525E52] mt-0.5 tabular-nums">
                        Kunjungan {trx.visitDate} · {trx.quantity} tiket · {trx.paymentMethodName}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                      <span className="font-display text-lg font-semibold text-[#244B35] tabular-nums">
                        {formatRupiah(trx.totalAmount)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#244B35]">
                        Detail <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
