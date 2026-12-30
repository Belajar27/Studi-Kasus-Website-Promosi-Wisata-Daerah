import { useEffect, useState, type FormEvent } from 'react';
import { Save, Plus, Trash2, ExternalLink, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  createAdminAccount,
  deleteAdminAccount,
  fetchAdminAccounts,
  updateAdminAccount,
  updateAdminProfile,
} from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import type { AdminRole, Profile } from '../../types';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';

export function AdminSettingsPage() {
  const { profile, setProfile, signOut } = useAuth();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(profile?.fullName ?? '');
  const [phone, setPhone] = useState(profile?.phone ?? '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [accounts, setAccounts] = useState<Profile[]>([]);
  const [newAcc, setNewAcc] = useState<{
    email: string;
    fullName: string;
    role: AdminRole;
    phone: string;
  }>({ email: '', fullName: '', role: 'editor', phone: '' });
  const [addingAcc, setAddingAcc] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Profile | null>(null);
  const [deleting, setDeleting] = useState(false);

  const isSuperAdmin = profile?.role === 'super_admin';

  const loadAccounts = async () => {
    try {
      setAccounts(await fetchAdminAccounts());
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal memuat daftar akun admin.');
    }
  };

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setPhone(profile.phone);
    }
    loadAccounts();
  }, [profile?.id]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const updated = await updateAdminProfile({
        fullName,
        phone,
        avatarUrl: profile?.avatarUrl || '',
      });
      setProfile(updated);
      showSuccess('Profil admin berhasil diperbarui.');
      await loadAccounts();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAccount = async (e: FormEvent) => {
    e.preventDefault();
    setAddingAcc(true);
    try {
      await createAdminAccount(newAcc);
      setNewAcc({ email: '', fullName: '', role: 'editor', phone: '' });
      showSuccess('Akun pengelola baru berhasil ditambahkan.');
      await loadAccounts();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menambahkan akun.');
    } finally {
      setAddingAcc(false);
    }
  };

  const handleToggleActive = async (acc: Profile) => {
    try {
      await updateAdminAccount(acc.id, { isActive: !acc.isActive });
      showSuccess(`Status akun ${acc.fullName} diperbarui.`);
      await loadAccounts();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal mengubah status akun.');
    }
  };

  const handleRoleChange = async (acc: Profile, role: AdminRole) => {
    try {
      await updateAdminAccount(acc.id, { role });
      showSuccess(`Peran ${acc.fullName} diperbarui.`);
      await loadAccounts();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal mengubah peran.');
    }
  };

  const handleDeleteAcc = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminAccount(deleteTarget.id);
      showSuccess('Akun pengelola dihapus.');
      setDeleteTarget(null);
      await loadAccounts();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Gagal menghapus akun.');
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="space-y-6">
      {/* Own Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-xl border border-[#E2DDD0] p-6 space-y-5"
      >
        <h2 className="font-sans text-base font-semibold text-[#202820]">Profil Admin</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            <label className="block text-sm font-medium">Email Akun Google</label>
            <input
              disabled
              value={profile?.email ?? ''}
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] bg-[#F7F3EA] text-sm text-[#525E52]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Nomor Telepon</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] text-sm tabular-nums"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium">Peran</label>
            <input
              disabled
              value={
                profile?.role === 'super_admin'
                  ? 'Super Admin'
                  : profile?.role === 'admin'
                    ? 'Admin'
                    : 'Editor'
              }
              className="w-full px-3.5 py-2 rounded-lg border border-[#E2DDD0] bg-[#F7F3EA] text-sm text-[#525E52]"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{savingProfile ? 'Menyimpan...' : 'Simpan Profil'}</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E2DDD0] text-sm font-medium text-[#9F2B2B] hover:bg-[#FFF5F5]"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar dari Sesi</span>
          </button>
        </div>
      </form>

      {/* Password & Google Security */}
      <section className="bg-white rounded-xl border border-[#E2DDD0] p-6 space-y-3">
        <h2 className="font-sans text-base font-semibold text-[#202820]">
          Keamanan & Kata Sandi
        </h2>
        <p className="text-sm text-[#525E52] leading-relaxed max-w-2xl">
          Login dashboard menggunakan autentikasi akun Google terverifikasi sehingga kata sandi dan verifikasi dua langkah dikelola langsung secara aman melalui akun Google Anda.
        </p>
        <a
          href="https://myaccount.google.com/security"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#244B35] text-sm font-medium text-[#244B35] hover:bg-[#F7F3EA]"
        >
          <span>Kelola Kata Sandi di Akun Google</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </section>

      {/* Admin Accounts */}
      <section className="bg-white rounded-xl border border-[#E2DDD0] overflow-hidden">
        <div className="p-6 border-b border-[#E2DDD0]">
          <h2 className="font-sans text-base font-semibold text-[#202820]">
            Manajemen Akun Admin
          </h2>
          <p className="text-xs text-[#525E52] mt-1">
            Daftar email Google yang memiliki izin masuk ke dashboard pengelola.
          </p>
        </div>

        {isSuperAdmin && (
          <form
            onSubmit={handleAddAccount}
            className="p-6 bg-[#F7F3EA]/60 border-b border-[#E2DDD0] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-4 space-y-1">
              <label className="block text-xs font-medium text-[#525E52]">Email Google</label>
              <input
                type="email"
                required
                value={newAcc.email}
                onChange={(e) => setNewAcc({ ...newAcc, email: e.target.value })}
                placeholder="adminbaru@gmail.com"
                className="w-full px-3 py-2 rounded-lg border border-[#E2DDD0] bg-white text-sm"
              />
            </div>
            <div className="sm:col-span-3 space-y-1">
              <label className="block text-xs font-medium text-[#525E52]">Nama Lengkap</label>
              <input
                required
                value={newAcc.fullName}
                onChange={(e) => setNewAcc({ ...newAcc, fullName: e.target.value })}
                placeholder="Nama pengelola"
                className="w-full px-3 py-2 rounded-lg border border-[#E2DDD0] bg-white text-sm"
              />
            </div>
            <div className="sm:col-span-3 space-y-1">
              <label className="block text-xs font-medium text-[#525E52]">Peran</label>
              <select
                value={newAcc.role}
                onChange={(e) => setNewAcc({ ...newAcc, role: e.target.value as AdminRole })}
                className="w-full px-3 py-2 rounded-lg border border-[#E2DDD0] bg-white text-sm"
              >
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
                <option value="super_admin">Super Admin</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={addingAcc}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#244B35] text-white text-sm font-medium hover:bg-[#193626] disabled:opacity-60"
              >
                <Plus className="w-4 h-4" /> Tambah
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-[#E2DDD0] text-left text-xs text-[#525E52]">
                <th className="px-6 py-3 font-medium">Pengelola</th>
                <th className="px-6 py-3 font-medium">Peran</th>
                <th className="px-6 py-3 font-medium">Status</th>
                {isSuperAdmin && <th className="px-6 py-3 font-medium text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {accounts.map((acc) => {
                const isSelf = acc.id === profile?.id;
                return (
                  <tr key={acc.id} className="border-b border-[#E2DDD0]/60 last:border-0">
                    <td className="px-6 py-3.5">
                      <p className="font-medium text-[#202820]">
                        {acc.fullName}
                        {isSelf ? ' (Anda)' : ''}
                      </p>
                      <p className="text-xs text-[#525E52]">{acc.email}</p>
                    </td>
                    <td className="px-6 py-3.5">
                      {isSuperAdmin && !isSelf ? (
                        <select
                          value={acc.role}
                          onChange={(e) => handleRoleChange(acc, e.target.value as AdminRole)}
                          className="px-2.5 py-1 rounded-lg border border-[#E2DDD0] text-xs bg-white"
                        >
                          <option value="editor">Editor</option>
                          <option value="admin">Admin</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                      ) : (
                        <span className="text-xs text-[#525E52]">
                          {acc.role === 'super_admin'
                            ? 'Super Admin'
                            : acc.role === 'admin'
                              ? 'Admin'
                              : 'Editor'}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5">
                      {isSuperAdmin && !isSelf ? (
                        <button
                          type="button"
                          onClick={() => handleToggleActive(acc)}
                          className={`text-xs font-medium underline ${
                            acc.isActive ? 'text-[#244B35]' : 'text-[#9F2B2B]'
                          }`}
                        >
                          {acc.isActive ? 'Aktif' : 'Nonaktif'}
                        </button>
                      ) : (
                        <span className="text-xs text-[#244B35]">
                          {acc.isActive ? 'Aktif' : 'Nonaktif'}
                        </span>
                      )}
                    </td>
                    {isSuperAdmin && (
                      <td className="px-6 py-3.5 text-right">
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(acc)}
                            aria-label={`Hapus ${acc.fullName}`}
                            className="p-2 rounded-lg text-[#9F2B2B] hover:bg-[#FFF5F5]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Akun Admin"
        description={`Cabut akses admin untuk "${deleteTarget?.email}"?`}
        loading={deleting}
        onConfirm={handleDeleteAcc}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
