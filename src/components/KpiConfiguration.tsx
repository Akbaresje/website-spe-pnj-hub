import React, { useState } from 'react';
import { Plus, Edit2, Trash2, CheckCircle2, AlertTriangle, HelpCircle, ShieldAlert, Activity } from 'lucide-react';
import { KPI, AssessmentSettings } from '../data/mockData';

interface KpiConfigurationProps {
  kpis: KPI[];
  settings: AssessmentSettings;
  onAddKpi: (kpi: Omit<KPI, 'id'>) => void;
  onEditKpi: (kpi: KPI) => void;
  onDeleteKpi: (id: string) => void;
  onUpdateSettings: (settings: AssessmentSettings) => void;
}

export const KpiConfiguration: React.FC<KpiConfigurationProps> = ({
  kpis,
  settings,
  onAddKpi,
  onEditKpi,
  onDeleteKpi,
  onUpdateSettings,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKpi, setEditingKpi] = useState<KPI | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    weight: 20,
    description: '',
  });

  const totalWeight = kpis.reduce((sum, kpi) => sum + kpi.weight, 0);

  const openAddModal = () => {
    setEditingKpi(null);
    setFormData({ name: '', weight: 15, description: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (kpi: KPI) => {
    setEditingKpi(kpi);
    setFormData({
      name: kpi.name,
      weight: kpi.weight,
      description: kpi.description,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || formData.weight <= 0) {
      alert('Nama KPI dan Bobot harus valid!');
      return;
    }

    if (editingKpi) {
      onEditKpi({
        ...editingKpi,
        name: formData.name,
        weight: formData.weight,
        description: formData.description,
      });
    } else {
      onAddKpi({
        name: formData.name,
        weight: formData.weight,
        description: formData.description,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Sistem & Kriteria KPI</h1>
          <p className="text-slate-500 text-sm">Sesuaikan kriteria penilaian, bobot kontribusi, dan ambang batas keaktifan fungsionaris.</p>
        </div>
        <button
          onClick={openAddModal}
          className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-semibold flex items-center space-x-2 shadow-md transition-all cursor-pointer border border-red-500/20"
        >
          <Plus size={14} />
          <span>Tambah Kriteria KPI</span>
        </button>
      </div>

      {/* Threshold Settings Panel */}
      <div className="bg-gradient-to-br from-red-950 via-red-900 to-red-950 text-white p-5 rounded-2xl shadow-xl border border-red-900/30 space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-red-500/20 rounded-xl border border-red-500/30 shrink-0">
            <ShieldAlert size={18} className="text-red-300" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Ambang Batas Keaktifan Officer & Manager</h3>
            <p className="text-red-200 text-xs leading-relaxed mt-0.5">
              Officer atau Manager yang nilai evaluasi rata-ratanya <strong>di bawah ambang batas</strong> ini akan otomatis berstatus <strong>Pasif (Inactive)</strong>. Status akan otomatis kembali <strong>Aktif</strong> jika nilai naik di atas ambang batas.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Minimum Score Slider */}
          <div className="bg-red-950/40 border border-red-900/50 p-4 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-red-200 uppercase tracking-wider">Nilai Minimum (Threshold)</label>
              <span className="text-xs font-extrabold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/30">
                {settings.minimumScore} / 100
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={settings.minimumScore}
              onChange={(e) => onUpdateSettings({ ...settings, minimumScore: parseInt(e.target.value) })}
              className="w-full h-1.5 bg-red-950 rounded-lg appearance-none cursor-pointer accent-amber-400"
            />
            <div className="flex justify-between text-[9px] text-red-300 font-semibold">
              <span>0 (Sangat Longgar)</span>
              <span>50</span>
              <span>100 (Sangat Ketat)</span>
            </div>
          </div>

          {/* Evaluation Mode Selector */}
          <div className="bg-red-950/40 border border-red-900/50 p-4 rounded-xl space-y-2">
            <label className="text-xs font-bold text-red-200 uppercase tracking-wider block">Mode Perhitungan Nilai</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onUpdateSettings({ ...settings, evaluationMode: 'latest' })}
                className={`px-3 py-2.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer text-left ${settings.evaluationMode === 'latest' ? 'bg-amber-500 border-amber-400 text-red-950 shadow-md' : 'bg-red-900/30 border-red-900 text-red-200 hover:bg-red-900/50'}`}
              >
                <div className="flex items-center gap-1.5">
                  <Activity size={12} />
                  <span>Bulan Terakhir</span>
                </div>
                <span className="block text-[9px] font-medium mt-0.5 opacity-80">Pakai nilai paling baru</span>
              </button>
              <button
                onClick={() => onUpdateSettings({ ...settings, evaluationMode: 'average' })}
                className={`px-3 py-2.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer text-left ${settings.evaluationMode === 'average' ? 'bg-amber-500 border-amber-400 text-red-950 shadow-md' : 'bg-red-900/30 border-red-900 text-red-200 hover:bg-red-900/50'}`}
              >
                <div className="flex items-center gap-1.5">
                  <Activity size={12} />
                  <span>Rata-rata Semua</span>
                </div>
                <span className="block text-[9px] font-medium mt-0.5 opacity-80">Rata-rata seluruh bulan</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Weight Sum Alert Banner */}
      {totalWeight !== 100 ? (
        <div className="p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
          <div className="flex items-start space-x-3 text-xs leading-normal">
            <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={18} />
            <div>
              <p className="font-bold">Total Bobot Tidak 100%!</p>
              <p className="text-slate-600">Total persentase bobot KPI saat ini adalah <span className="font-bold text-amber-700">{totalWeight}%</span>. Pastikan jumlah bobot seluruh kriteria tepat 100% agar formula rata-rata berjalan dengan presisi.</p>
            </div>
          </div>
          <div className="shrink-0 text-right font-extrabold text-amber-800 bg-amber-100 border border-amber-200 px-3 py-1 rounded-xl text-xs">
            {totalWeight}% / 100%
          </div>
        </div>
      ) : (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shadow-xs">
          <div className="flex items-start space-x-3 text-xs leading-normal">
            <CheckCircle2 className="text-emerald-500 shrink-0 mt-0.5" size={18} />
            <div>
              <p className="font-bold">Total Bobot Sempurna (100%)</p>
              <p className="text-slate-600">Seluruh bobot KPI telah terkonfigurasi dengan seimbang. Direktur dapat mulai menginput nilai dengan formula ini secara akurat.</p>
            </div>
          </div>
          <div className="shrink-0 text-right font-extrabold text-emerald-800 bg-emerald-100 border border-emerald-200 px-3 py-1 rounded-xl text-xs">
            100%
          </div>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {kpis.map((kpi) => (
          <div key={kpi.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <div className="flex items-start justify-between">
                <h3 className="font-bold text-slate-800 text-sm max-w-[70%]">{kpi.name}</h3>
                <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-lg border border-red-100 shrink-0">
                  Bobot: {kpi.weight}%
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium leading-normal">{kpi.description}</p>
            </div>

            {/* Slider visual track */}
            <div className="space-y-2">
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-red-500 h-full rounded-full" 
                  style={{ width: `${kpi.weight}%` }}
                ></div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-50">
                <button
                  onClick={() => openEditModal(kpi)}
                  className="px-2.5 py-1.5 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg text-[10px] font-bold text-slate-600 cursor-pointer flex items-center space-x-1"
                >
                  <Edit2 size={10} />
                  <span>Edit KPI</span>
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Apakah Anda yakin ingin menghapus kriteria ${kpi.name}?`)) {
                      onDeleteKpi(kpi.id);
                    }
                  }}
                  className="px-2.5 py-1.5 border border-red-100 hover:bg-red-50 text-red-500 rounded-lg text-[10px] font-bold cursor-pointer flex items-center space-x-1"
                >
                  <Trash2 size={10} />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Instruction Card */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row items-start gap-4">
        <div className="p-2.5 bg-white text-slate-500 rounded-xl shrink-0 mt-0.5 border border-slate-150">
          <HelpCircle size={20} />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-slate-800 text-sm">Ketentuan Pengaturan KPI</h4>
          <ul className="text-slate-600 text-xs leading-relaxed list-disc list-inside space-y-1">
            <li>Kriteria di atas digunakan langsung oleh fungsionaris direktur divisi saat memberi nilai.</li>
            <li>Mengubah bobot di sini akan secara dinamis memperbarui kalkulasi nilai fungsionaris pada database secara langsung.</li>
            <li>Bobot terkecil disarankan 10%, dan bobot terbesar 40% agar evaluasi fungsionaris tetap objektif dan komprehensif.</li>
          </ul>
        </div>
      </div>

      {/* Modal Add/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              {editingKpi ? 'Edit Kriteria KPI' : 'Tambah Kriteria KPI Baru'}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Nama Kriteria *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Tanggung Jawab Proker"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 focus:border-red-500 focus:bg-white rounded-lg text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                  <label>Bobot Penilaian (%) *</label>
                  <span className="text-red-600 font-extrabold">{formData.weight}%</span>
                </div>
                <div className="flex items-center space-x-3">
                  <input
                    type="range"
                    min="5"
                    max="50"
                    step="5"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: parseInt(e.target.value) })}
                    className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer focus:outline-none accent-red-600"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500">Deskripsi / Penjelasan Kriteria</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Contoh: Menilai ketepatan waktu penyelesaian, kualitas hasil, dan laporan pertanggungjawaban program kerja."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 rounded-lg p-2.5 text-xs font-medium focus:outline-none"
                ></textarea>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold shadow-md transition-colors cursor-pointer"
                >
                  {editingKpi ? 'Perbarui Kriteria' : 'Simpan Kriteria'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
