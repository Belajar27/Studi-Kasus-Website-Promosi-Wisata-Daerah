import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import { fetchAdminDashboard } from '../../services/api';
import type { DashboardSummary } from '../../types';
import { formatDayMonth, formatRupiah, formatShortDate } from '../../lib/format';

export function AdminDashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAdminDashboard()
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Gagal memuat ringkasan.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-white border border-[#E2DDD0] animate-pulse" />
          ))}
        </div>
        <div className="h-80 rounded-xl bg-white border border-[#E2DDD0] animate-pulse" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 rounded-xl bg-[#FFF5F5] border border-[#F0CACA] text-sm text-[#8B1E1E]">
        {error || 'Ringkasan dashboard tidak tersedia.'}
      </div>
    );
  }

  const chartData = data.visitSeries.map((v) => ({
    label: formatDayMonth(v.visitDate),
    kunjungan: v.pageViews,
    unik: v.uniqueVisitors,
  }));

  const stats = [
    {
      label: 'Pendapatan Lunas',
      value: formatRupiah(data.stats.paidRevenue || 0),
      sub: `${data.stats.transactionsTotal} transaksi (${data.stats.transactionsWaiting} perlu verifikasi)`,
      to: '/admin/transaksi',
    },
    {
      label: 'Total Destinasi',
      value: data.stats.destinationsTotal,
      sub: `${data.stats.destinationsPublished} dipublikasikan`,
      to: '/admin/destinasi',
    },
    {
      label: 'Galeri Foto & Video',
      value: data.stats.galleriesTotal + data.stats.videosTotal,
      sub: `${data.stats.galleriesTotal} foto · ${data.stats.videosTotal} video`,
      to: '/admin/galeri',
    },
    {
      label: 'Pesan Masuk',
      value: data.stats.messagesTotal,
      sub: `${data.stats.messagesUnread} belum dibaca`,
      to: '/admin/kontak',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            to={s.to}
            className="bg-white rounded-xl border border-[#E2DDD0] p-5 hover:border-[#244B35] transition-colors flex flex-col justify-between"
          >
            <p className="text-xs font-medium text-[#525E52]">{s.label}</p>
            <p className="mt-2 font-display text-3xl font-semibold text-[#202820] tabular-nums">
              {s.value}
            </p>
            <p className="mt-1 text-xs text-[#244B35]">{s.sub}</p>
          </Link>
        ))}
      </div>

      {/* Visit Chart */}
      <section className="bg-white rounded-xl border border-[#E2DDD0] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-sans text-base font-semibold text-[#202820]">
              Grafik Kunjungan Website (14 Hari Terakhir)
            </h2>
            <p className="text-xs text-[#525E52] mt-0.5 tabular-nums">
              Total {data.stats.totalViewsLast14Days.toLocaleString('id-ID')} tayangan halaman
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#525E52]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#244B35]" />
              Tayangan Halaman
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#A5B98A]" />
              Pengunjung Unik
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="fillViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#244B35" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#244B35" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2DDD0" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#525E52', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#525E52', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E2DDD0',
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="kunjungan"
                name="Tayangan Halaman"
                stroke="#244B35"
                strokeWidth={2}
                fill="url(#fillViews)"
              />
              <Area
                type="monotone"
                dataKey="unik"
                name="Pengunjung Unik"
                stroke="#A5B98A"
                strokeWidth={2}
                fill="transparent"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Bottom 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Destinations */}
        <section className="lg:col-span-6 bg-white rounded-xl border border-[#E2DDD0] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2DDD0] flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold text-[#202820]">
              Destinasi Paling Banyak Dilihat
            </h2>
            <Link
              to="/admin/destinasi"
              className="text-xs font-medium text-[#244B35] hover:underline inline-flex items-center gap-1"
            >
              Kelola <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E2DDD0] text-left text-xs text-[#525E52]">
                  <th className="px-5 py-3 font-medium">Destinasi</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Dilihat</th>
                </tr>
              </thead>
              <tbody>
                {data.topDestinations.map((d) => (
                  <tr key={d.id} className="border-b border-[#E2DDD0]/60 last:border-0">
                    <td className="px-5 py-3">
                      <p className="font-medium text-[#202820]">{d.name}</p>
                      <p className="text-xs text-[#525E52]">{d.category}</p>
                    </td>
                    <td className="px-5 py-3 text-xs text-[#525E52]">
                      {d.status === 'published' ? 'Publik' : 'Draf'}
                    </td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums text-[#202820]">
                      {d.viewCount.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Messages */}
        <section className="lg:col-span-6 bg-white rounded-xl border border-[#E2DDD0] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2DDD0] flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold text-[#202820]">Pesan Terbaru</h2>
            <Link
              to="/admin/kontak"
              className="text-xs font-medium text-[#244B35] hover:underline inline-flex items-center gap-1"
            >
              Semua Pesan <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {data.recentMessages.length === 0 ? (
            <p className="px-5 py-8 text-sm text-[#525E52] text-center">Belum ada pesan masuk.</p>
          ) : (
            <ul className="divide-y divide-[#E2DDD0]/60">
              {data.recentMessages.map((m) => (
                <li key={m.id} className="px-5 py-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[#202820] truncate">
                      {m.senderName}
                    </p>
                    <span className="text-xs text-[#525E52] shrink-0 tabular-nums">
                      {formatShortDate(m.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#244B35] mt-0.5 truncate">
                    {m.subject}
                    {m.status === 'unread' ? ' · Baru' : ''}
                  </p>
                  <p className="text-xs text-[#525E52] mt-1 line-clamp-1">{m.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
