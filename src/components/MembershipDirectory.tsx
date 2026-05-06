import React, { useState } from 'react';
import { Search, Plus, Download, Edit2, Trash2, Shield, UserCheck, UserX, AlertCircle } from 'lucide-react';
import { Member, Division, Period, MemberRole } from '../data/mockData';

interface MembershipDirectoryProps {
  members: Member[];
  divisions: Division[];
  periods: Period[];
  activePeriodId: string;
  onAddMember: (member: Omit<Member, 'id' | 'joinDate'>) => void;
  onEditMember: (member: Member) => void;
  onDeleteMember: (id: string) => void;
}

export const MembershipDirectory: React.FC<MembershipDirectoryProps> = ({
  members,
  divisions,
  periods,
  activePeriodId,
  onAddMember,
  onEditMember,
  onDeleteMember,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('all');
  const [selectedRole, setSelectedRole] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedPeriod, setSelectedPeriod] = useState('all');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);

  const [formData, setFormData] = useState({
    name: '', nim: '', email: '', phone: '',
    divisionId: divisions[0]?.id || '',
    role: 'Officer' as MemberRole,
    status: 'Active' as Member['status'],
    speId: 'Not Registered',
    periodId: activePeriodId,
  });

  // Hierarchy order: President > Vice President > Director > Manager > Officer > General Member
  const roleHierarchy: Record<MemberRole, number> = {
    'President': 1,
    'Vice President': 2,
    'Director': 3,
    'Manager': 4,
    'Officer': 5,
    'General Member': 6,
  };

  const filteredMembers = members
    .filter((m) => {
      const matchesSearch = m.name.toLowerCase().includes(searchTerm.toLowerCase()) || m.nim.includes(searchTerm);
      const matchesDivision = selectedDivision === 'all' || m.divisionId === selectedDivision;
      const matchesRole = selectedRole === 'all' || m.role === selectedRole;
      const matchesStatus = selectedStatus === 'all' || m.status === selectedStatus;
      const matchesPeriod = selectedPeriod === 'all' || m.periodId === selectedPeriod;
      return matchesSearch && matchesDivision && matchesRole && matchesStatus && matchesPeriod;
    })
    .sort((a, b) => {
      // 1. Sort by role hierarchy
      const roleDiff = roleHierarchy[a.role] - roleHierarchy[b.role];
      if (roleDiff !== 0) return roleDiff;

      // 2. Within same role, sort by division order (based on divisions array)
      const divIndexA = divisions.findIndex((d) => d.id === a.divisionId);
      const divIndexB = divisions.findIndex((d) => d.id === b.divisionId);
      const divDiff = (divIndexA === -1 ? 999 : divIndexA) - (divIndexB === -1 ? 999 : divIndexB);
      if (divDiff !== 0) return divDiff;

      // 3. Within same role and division, sort alphabetically by name
      return a.name.localeCompare(b.name);
    });

  const openAddModal = () => {
    setEditingMember(null);
    setFormData({
      name: '', nim: '', email: '', phone: '',
      divisionId: divisions[0]?.id || '',
      role: 'Officer', status: 'Active', speId: '', periodId: activePeriodId,
    });
    setIsAddModalOpen(true);
  };

  const openEditModal = (member: Member) => {
    setEditingMember(member);
    setFormData({
      name: member.name, nim: member.nim, email: member.email, phone: member.phone,
      divisionId: member.divisionId, role: member.role, status: member.status,
      speId: member.speId === 'Not Registered' ? '' : member.speId, periodId: member.periodId,
    });
    setIsEditModalOpen(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.nim.trim()) { alert('Nama dan NIM wajib diisi!'); return; }
    onAddMember({
      name: formData.name, nim: formData.nim,
      email: formData.email || `${formData.name.toLowerCase().replace(/\s+/g, '')}@pnj.ac.id`,
      phone: formData.phone || '-',
      divisionId: formData.divisionId, role: formData.role, status: formData.status,
      speId: formData.speId.trim() || 'Not Registered', periodId: formData.periodId,
    });
    setIsAddModalOpen(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    if (!formData.name.trim() || !formData.nim.trim()) { alert('Nama dan NIM wajib diisi!'); return; }
    onEditMember({
      ...editingMember,
      name: formData.name, nim: formData.nim, email: formData.email, phone: formData.phone,
      divisionId: formData.divisionId, role: formData.role, status: formData.status,
      speId: formData.speId.trim() || 'Not Registered', periodId: formData.periodId,
    });
    setIsEditModalOpen(false);
    setEditingMember(null);
  };

  const handleExportCSV = () => {
    const headers = ['Nama', 'NIM', 'Email', 'No. HP', 'Divisi', 'Role', 'Status', 'SPE ID', 'Periode', 'Tanggal Join'];
    const rows = filteredMembers.map((m) => {
      const divisionName = divisions.find((d) => d.id === m.divisionId)?.name || 'General Member';
      const periodName = periods.find((p) => p.id === m.periodId)?.name || m.periodId;
      return [m.name, m.nim, m.email, m.phone, divisionName, m.role, m.status, m.speId, periodName, m.joinDate];
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.map((v) => `"${v}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rekap_spe_pnj_${activePeriodId}.csv`);
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
  };

  const getRoleBadgeColor = (role: MemberRole) => {
    switch (role) {
      case 'President': return 'bg-red-800 text-white border-red-900';
      case 'Vice President': return 'bg-red-700 text-white border-red-800';
      case 'Director': return 'bg-red-600 text-white border-red-700';
      case 'Manager': return 'bg-rose-500 text-white border-rose-600';
      case 'Officer': return 'bg-rose-400 text-white border-rose-500';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const renderFormFields = () => (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500">Nama Lengkap *</label>
          <input type="text" required placeholder="Contoh: Andi Wijaya" value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-red-500 focus:bg-white rounded-lg text-xs font-semibold focus:outline-none" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500">NIM *</label>
          <input type="text" required placeholder="Contoh: 2303321045" value={formData.nim}
            onChange={(e) => setFormData({ ...formData, nim: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-red-500 focus:bg-white rounded-lg text-xs font-semibold focus:outline-none" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500">Email</label>
          <input type="email" placeholder="andi@pnj.ac.id" value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-red-500 focus:bg-white rounded-lg text-xs font-semibold focus:outline-none" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500">No. HP</label>
          <input type="text" placeholder="08123456789" value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-red-500 focus:bg-white rounded-lg text-xs font-semibold focus:outline-none" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500">Role / Jabatan</label>
          <select value={formData.role}
            onChange={(e) => {
              const r = e.target.value as MemberRole;
              setFormData({ ...formData, role: r, divisionId: (r === 'President' || r === 'Vice President' || r === 'General Member') ? '' : (formData.divisionId || divisions[0]?.id || '') });
            }}
            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer">
            <option value="President">President</option>
            <option value="Vice President">Vice President</option>
            <option value="Director">Director</option>
            <option value="Manager">Manager</option>
            <option value="Officer">Officer</option>
            <option value="General Member">General Member (Non-Divisi)</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500">Divisi</label>
          {(formData.role === 'President' || formData.role === 'Vice President' || formData.role === 'General Member') ? (
            <div className="p-2 bg-red-50 border border-red-100 rounded-lg text-[10px] text-red-700 leading-tight font-semibold">
              {formData.role === 'General Member' ? '🌍 Bebas Divisi. Dapat mengikuti kegiatan seluruh divisi.' : '👑 Jabatan Executive Board. Tidak terikat divisi tertentu.'}
            </div>
          ) : (
            <select value={formData.divisionId}
              onChange={(e) => setFormData({ ...formData, divisionId: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer">
              {divisions.map((div) => <option key={div.id} value={div.id}>{div.name}</option>)}
            </select>
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500">Periode Kepengurusan</label>
          <select value={formData.periodId}
            onChange={(e) => setFormData({ ...formData, periodId: e.target.value })}
            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer">
            {periods.map((p) => <option key={p.id} value={p.id}>{p.name} {p.isActive ? '(Aktif)' : ''}</option>)}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500">ID SPE</label>
          <input type="text" placeholder="SPE-2025-5012" value={formData.speId}
            onChange={(e) => setFormData({ ...formData, speId: e.target.value })}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-red-500 focus:bg-white rounded-lg text-xs font-semibold focus:outline-none" />
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-xs font-bold text-slate-500">Status Keaktifan</label>
        <select value={formData.status}
          onChange={(e) => setFormData({ ...formData, status: e.target.value as Member['status'] })}
          className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer">
          <option value="Active">Aktif</option>
          <option value="Inactive">Tidak Aktif (Pasif)</option>
        </select>
      </div>
    </>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rekap Anggota & Pengurus</h1>
          <p className="text-slate-500 text-sm">Kelola seluruh daftar membership, fungsionaris divisi, dan status registrasi SPE per periode.</p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button onClick={handleExportCSV}
            className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-semibold flex items-center space-x-2 shadow-sm transition-colors cursor-pointer">
            <Download size={14} /><span>Ekspor CSV ({filteredMembers.length})</span>
          </button>
          <button onClick={openAddModal}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-semibold flex items-center space-x-2 shadow-md transition-all cursor-pointer border border-red-500/20">
            <Plus size={14} /><span>Tambah Anggota</span>
          </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-3.5">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400"><Search size={16} /></span>
          <input type="text" placeholder="Cari nama atau NIM..." value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 hover:border-slate-300 focus:border-red-500 focus:bg-white rounded-xl text-sm transition-all focus:outline-none" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500">Divisi</label>
            <select value={selectedDivision} onChange={(e) => setSelectedDivision(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer">
              <option value="all">Semua Divisi</option>
              {divisions.map((div) => <option key={div.id} value={div.id}>{div.name} ({div.code})</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500">Role</label>
            <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer">
              <option value="all">Semua Role</option>
              <option value="President">President</option>
              <option value="Vice President">Vice President</option>
              <option value="Director">Director</option>
              <option value="Manager">Manager</option>
              <option value="Officer">Officer</option>
              <option value="General Member">General Member</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500">Status</label>
            <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer">
              <option value="all">Semua Status</option>
              <option value="Active">Aktif</option>
              <option value="Inactive">Tidak Aktif</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-slate-500">Periode</label>
            <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer">
              <option value="all">Semua Periode</option>
              {periods.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nama & NIM</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Divisi</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Periode</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">SPE ID</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => {
                  const div = divisions.find((d) => d.id === member.divisionId);
                  const period = periods.find((p) => p.id === member.periodId);
                  return (
                    <tr key={member.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4">
                        <div className="font-semibold text-slate-800 text-sm">{member.name}</div>
                        <div className="text-xs text-slate-400">NIM: {member.nim}</div>
                      </td>
                      <td className="p-4">
                        {member.role === 'General Member' || member.role === 'President' || member.role === 'Vice President' ? (
                          <span className="inline-flex items-center space-x-1 text-[10px] font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded-lg border border-red-100">
                            {member.role === 'General Member' ? '🌍 Non-Divisi' : '👑 Executive Board'}
                          </span>
                        ) : div ? (
                          <div className="inline-flex items-center space-x-1.5 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                            <span className="text-xs font-bold text-slate-700">{div.code}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">N/A</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${getRoleBadgeColor(member.role)}`}>
                          {member.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-xs text-slate-600 font-medium">{period?.name || member.periodId}</span>
                      </td>
                      <td className="p-4">
                        {member.speId !== 'Not Registered' ? (
                          <span className="inline-flex items-center space-x-1 text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-lg border border-red-100">
                            <Shield size={10} className="shrink-0" /><span>{member.speId}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 text-xs font-medium text-slate-400 bg-slate-50 px-2 py-0.5 rounded-lg border border-slate-100"><span>Belum Ada</span></span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1 items-start">
                          {member.status === 'Active' ? (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              <UserCheck size={10} /><span>Aktif</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center space-x-1 text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                              <UserX size={10} /><span>Pasif</span>
                            </span>
                          )}
                          {(member.role === 'Officer' || member.role === 'Manager') && (
                            <span className="text-[9px] font-semibold text-slate-400 italic" title="Status dikontrol otomatis oleh ambang batas KPI">
                              Auto by KPI
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button onClick={() => openEditModal(member)} className="p-1.5 hover:bg-red-50 text-slate-500 hover:text-red-600 rounded-lg transition-colors cursor-pointer" title="Edit Data"><Edit2 size={14} /></button>
                          <button onClick={() => { if (confirm(`Hapus ${member.name}?`)) onDeleteMember(member.id); }}
                            className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer" title="Hapus Data"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 text-sm">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <AlertCircle size={28} className="text-slate-300" />
                      <p className="font-medium">Tidak ada anggota yang cocok dengan filter.</p>
                      <button onClick={() => { setSearchTerm(''); setSelectedDivision('all'); setSelectedRole('all'); setSelectedStatus('all'); setSelectedPeriod('all'); }}
                        className="text-xs font-semibold text-red-600 hover:underline cursor-pointer">Reset Semua Filter</button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-medium text-slate-500">
          <div>Menampilkan <span className="text-slate-800 font-bold">{filteredMembers.length}</span> dari <span className="text-slate-800 font-bold">{members.length}</span> total anggota.</div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 bg-red-800 rounded-full border border-red-900"></span><span>Pres/VP: <span className="font-bold text-slate-700">{filteredMembers.filter(m => m.role === 'President' || m.role === 'Vice President').length}</span></span></div>
            <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 bg-red-600 rounded-full border border-red-700"></span><span>Directors: <span className="font-bold text-slate-700">{filteredMembers.filter(m => m.role === 'Director').length}</span></span></div>
            <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 bg-rose-500 rounded-full border border-rose-600"></span><span>Managers: <span className="font-bold text-slate-700">{filteredMembers.filter(m => m.role === 'Manager').length}</span></span></div>
            <div className="flex items-center space-x-1.5"><span className="w-2.5 h-2.5 bg-rose-400 rounded-full border border-rose-500"></span><span>Officers: <span className="font-bold text-slate-700">{filteredMembers.filter(m => m.role === 'Officer').length}</span></span></div>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Tambah Anggota SPE PNJ Baru</h3>
            <form onSubmit={handleAddSubmit} className="space-y-4">{renderFormFields()}
              <div className="flex items-center justify-end space-x-2 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer">Batal</button>
                <button type="submit" className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold shadow-md transition-colors cursor-pointer">Simpan Anggota</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editingMember && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Edit Data Anggota SPE</h3>
            <form onSubmit={handleEditSubmit} className="space-y-4">{renderFormFields()}
              <div className="flex items-center justify-end space-x-2 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => { setIsEditModalOpen(false); setEditingMember(null); }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer">Batal</button>
                <button type="submit" className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold shadow-md transition-colors cursor-pointer">Perbarui Data</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
