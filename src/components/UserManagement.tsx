import React, { useState, useEffect } from 'react';
import { Shield, CheckCircle2, XCircle, UserCog, Mail } from 'lucide-react';
import { Division } from '../data/mockData';
import { UserProfile, UserRole, subscribeAllUsers, updateUserRole } from '../firebase/authService';

interface Props {
  divisions: Division[];
  currentUserUid: string;
}

export const UserManagement: React.FC<Props> = ({ divisions, currentUserUid }) => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved'>('all');

  useEffect(() => {
    const unsub = subscribeAllUsers((data) => setUsers(data));
    return unsub;
  }, []);

  const filteredUsers = users.filter((u) => {
    if (filterStatus === 'pending') return !u.approved;
    if (filterStatus === 'approved') return u.approved;
    return true;
  }).sort((a, b) => {
    // Pending users on top
    if (a.approved !== b.approved) return a.approved ? 1 : -1;
    return a.displayName.localeCompare(b.displayName);
  });

  const handleApprove = async (user: UserProfile, role: UserRole, divisionId: string) => {
    try {
      await updateUserRole(user.uid, role, divisionId, true);
      alert(`✅ ${user.displayName} berhasil disetujui sebagai ${role.toUpperCase()}!`);
    } catch (err) {
      alert('❌ Gagal mengupdate user. Coba lagi.');
    }
  };

  const handleReject = async (user: UserProfile) => {
    if (!confirm(`Tolak akses untuk ${user.displayName}?`)) return;
    try {
      await updateUserRole(user.uid, 'pending', '', false);
      alert(`❌ ${user.displayName} ditolak aksesnya.`);
    } catch (err) {
      alert('Gagal. Coba lagi.');
    }
  };

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'bg-red-700 text-white border-red-800';
      case 'director': return 'bg-rose-500 text-white border-rose-600';
      case 'member': return 'bg-rose-300 text-rose-900 border-rose-400';
      default: return 'bg-amber-100 text-amber-800 border-amber-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manajemen User & Akses</h1>
          <p className="text-slate-500 text-sm">Approve user yang baru daftar dan atur role/divisi mereka.</p>
        </div>
        <div className="flex items-center space-x-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="bg-white border border-slate-200 px-3 py-2 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer shadow-sm"
          >
            <option value="all">Semua User</option>
            <option value="pending">Pending Approval</option>
            <option value="approved">Sudah Disetujui</option>
          </select>
        </div>
      </div>

      {/* Pending Alert */}
      {users.filter((u) => !u.approved).length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3">
          <Shield className="text-amber-600 shrink-0 mt-0.5" size={18} />
          <div>
            <p className="text-amber-900 font-bold text-sm">{users.filter((u) => !u.approved).length} User Menunggu Approval</p>
            <p className="text-amber-700 text-xs mt-0.5">Setujui akses mereka di tabel di bawah untuk membuka akses ke portal SPE Hub.</p>
          </div>
        </div>
      )}

      {/* User List */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nama & Email</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role Saat Ini</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Divisi</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.length > 0 ? filteredUsers.map((user) => (
                <UserRow
                  key={user.uid}
                  user={user}
                  divisions={divisions}
                  isSelf={user.uid === currentUserUid}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  getRoleBadge={getRoleBadge}
                />
              )) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400 text-sm font-medium">
                    Belum ada user yang cocok dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-red-50 border border-red-100 rounded-2xl p-5 space-y-2">
        <h4 className="font-bold text-red-950 text-sm">📚 Panduan Role:</h4>
        <ul className="text-red-900 text-xs space-y-1 list-disc list-inside">
          <li><strong>Admin</strong> — Akses penuh: kelola user, semua divisi, semua menu (untuk Membership Chair, President, VP)</li>
          <li><strong>Director</strong> — Bisa input nilai officer di divisinya saja, lihat dashboard, dan kelola journey plan divisi</li>
          <li><strong>Member</strong> — Hanya bisa lihat dashboard & nilai dirinya sendiri (untuk Manager/Officer)</li>
        </ul>
      </div>
    </div>
  );
};

// =====================
// User Row Component
// =====================
interface RowProps {
  user: UserProfile;
  divisions: Division[];
  isSelf: boolean;
  onApprove: (user: UserProfile, role: UserRole, divisionId: string) => void;
  onReject: (user: UserProfile) => void;
  getRoleBadge: (role: UserRole) => string;
}

const UserRow: React.FC<RowProps> = ({ user, divisions, isSelf, onApprove, onReject, getRoleBadge }) => {
  const [editMode, setEditMode] = useState(false);
  const [tempRole, setTempRole] = useState<UserRole>(user.role === 'pending' ? 'director' : user.role);
  const [tempDivision, setTempDivision] = useState(user.divisionId);

  const division = divisions.find((d) => d.id === user.divisionId);

  return (
    <tr className="hover:bg-slate-50/50 transition-colors">
      <td className="p-4">
        <div className="font-semibold text-slate-800 text-sm">{user.displayName}</div>
        <div className="text-xs text-slate-400 flex items-center space-x-1 mt-0.5">
          <Mail size={10} />
          <span>{user.email}</span>
        </div>
      </td>
      <td className="p-4">
        {user.approved ? (
          <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            <CheckCircle2 size={10} /><span>Approved</span>
          </span>
        ) : (
          <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
            <Shield size={10} /><span>Pending</span>
          </span>
        )}
      </td>
      <td className="p-4">
        {editMode ? (
          <select
            value={tempRole}
            onChange={(e) => setTempRole(e.target.value as UserRole)}
            className="bg-slate-50 border border-slate-200 px-2 py-1 rounded text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer"
          >
            <option value="admin">Admin</option>
            <option value="director">Director</option>
            <option value="member">Member</option>
          </select>
        ) : (
          <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase ${getRoleBadge(user.role)}`}>
            {user.role}
          </span>
        )}
      </td>
      <td className="p-4">
        {editMode ? (
          <select
            value={tempDivision}
            onChange={(e) => setTempDivision(e.target.value)}
            disabled={tempRole === 'admin'}
            className="bg-slate-50 border border-slate-200 px-2 py-1 rounded text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer disabled:opacity-50"
          >
            <option value="">— Tidak Ada Divisi —</option>
            {divisions.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        ) : (
          <span className="text-xs text-slate-600 font-medium">
            {division ? division.name : <span className="text-slate-400 italic">Tidak ada</span>}
          </span>
        )}
      </td>
      <td className="p-4">
        {isSelf ? (
          <span className="text-[10px] text-slate-400 italic">Akun kamu</span>
        ) : editMode ? (
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => { onApprove(user, tempRole, tempDivision); setEditMode(false); }}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-md text-[10px] font-bold transition-colors cursor-pointer"
            >
              Simpan
            </button>
            <button
              onClick={() => setEditMode(false)}
              className="px-2.5 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-md text-[10px] font-bold transition-colors cursor-pointer"
            >
              Batal
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setEditMode(true)}
              className="px-2.5 py-1 bg-red-600 hover:bg-red-500 text-white rounded-md text-[10px] font-bold flex items-center space-x-1 transition-colors cursor-pointer"
            >
              <UserCog size={10} />
              <span>{user.approved ? 'Edit' : 'Setujui'}</span>
            </button>
            {user.approved && (
              <button
                onClick={() => onReject(user)}
                className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                title="Cabut Akses"
              >
                <XCircle size={14} />
              </button>
            )}
          </div>
        )}
      </td>
    </tr>
  );
};
