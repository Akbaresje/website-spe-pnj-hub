import React, { useState } from 'react';
import { User, CheckCircle, Save, Sliders, Calendar, AlertTriangle } from 'lucide-react';
import { Member, Division, KPI, MonthlyEvaluation } from '../data/mockData';

interface AssessmentSystemProps {
  members: Member[];
  divisions: Division[];
  kpis: KPI[];
  evaluations: MonthlyEvaluation[];
  activePeriodId: string;
  currentMonth: number;
  currentYear: number;
  onSaveEvaluation: (evaluation: Omit<MonthlyEvaluation, 'id' | 'lastUpdated'>) => void;
  selectedDivisionId: string;
  setSelectedDivisionId: (id: string) => void;
}

export const AssessmentSystem: React.FC<AssessmentSystemProps> = ({
  members, divisions, kpis, evaluations, activePeriodId, currentMonth, currentYear,
  onSaveEvaluation, selectedDivisionId, setSelectedDivisionId,
}) => {
  const [simulatedRole, setSimulatedRole] = useState<'membership-chair' | string>('membership-chair');
  const [selectedOfficerId, setSelectedOfficerId] = useState<string | null>(null);
  const [viewMonth, setViewMonth] = useState(currentMonth);
  const [viewYear, setViewYear] = useState(currentYear);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState('');

  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  const handleRoleChange = (roleVal: string) => {
    setSimulatedRole(roleVal);
    setSelectedOfficerId(null);
    if (roleVal !== 'membership-chair') {
      const divId = roleVal.replace('director-', '');
      setSelectedDivisionId(divId);
    }
  };

  const canEditDivision = (divId: string) => {
    if (simulatedRole === 'membership-chair') return true;
    return simulatedRole === `director-${divId}`;
  };

  const activeDiv = divisions.find((d) => d.id === selectedDivisionId);
  const periodMembers = members.filter((m) => m.periodId === activePeriodId);
  const gradableOfficers = periodMembers.filter(
    (m) => m.divisionId === selectedDivisionId && (m.role === 'Officer' || m.role === 'Manager')
  );

  const handleSelectOfficer = (officer: Member) => {
    setSelectedOfficerId(officer.id);
    const existingEval = evaluations.find((e) =>
      e.memberId === officer.id && e.month === viewMonth && e.year === viewYear && e.periodId === activePeriodId
    );
    if (existingEval) {
      setScores(existingEval.scores);
      setNotes(existingEval.notes || '');
    } else {
      const defaultScores: Record<string, number> = {};
      kpis.forEach((kpi) => { defaultScores[kpi.id] = 80; });
      setScores(defaultScores);
      setNotes('');
    }
  };

  const handleScoreChange = (kpiId: string, val: number) => {
    setScores((prev) => ({ ...prev, [kpiId]: val }));
  };

  const handleSave = () => {
    if (!selectedOfficerId) return;
    let updaterName = 'Membership Chair';
    if (simulatedRole !== 'membership-chair') {
      const activeDirector = divisions.find((d) => `director-${d.id}` === simulatedRole);
      updaterName = activeDirector ? `${activeDirector.name} (${activeDirector.code} Director)` : 'Division Director';
    }
    onSaveEvaluation({
      memberId: selectedOfficerId, divisionId: selectedDivisionId, periodId: activePeriodId,
      month: viewMonth, year: viewYear, scores, notes, updatedBy: updaterName,
    });
    alert(`Penilaian ${monthNames[viewMonth - 1]} ${viewYear} berhasil disimpan!`);
    setSelectedOfficerId(null);
  };

  const calculateWeightedScore = (scoresObj: Record<string, number>) => {
    let totalScore = 0, totalWeight = 0;
    kpis.forEach((kpi) => {
      const s = scoresObj[kpi.id] || 0;
      totalScore += s * (kpi.weight / 100);
      totalWeight += kpi.weight;
    });
    return totalWeight > 0 ? (totalScore / totalWeight) * 100 : 0;
  };

  const currentWeightedAvg = calculateWeightedScore(scores);

  const getPerformanceDetails = (score: number) => {
    if (score >= 90) return { label: 'A - Outstanding', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };
    if (score >= 80) return { label: 'B - High Performing', color: 'bg-blue-100 text-blue-800 border-blue-200' };
    if (score >= 70) return { label: 'C - Good', color: 'bg-amber-100 text-amber-800 border-amber-200' };
    return { label: 'D - Needs Improvement', color: 'bg-red-100 text-red-800 border-red-200' };
  };

  const performance = getPerformanceDetails(currentWeightedAvg);

  // Get director of this division
  const divisionDirector = periodMembers.find((m) => m.divisionId === selectedDivisionId && m.role === 'Director');

  return (
    <div className="space-y-6">
      {/* Simulator Banner */}
      <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-sm border border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-1 bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-md text-[10px] font-bold border border-amber-500/20">SIMULATOR AKSES</div>
          <h2 className="text-sm font-bold">Sesuaikan Peran untuk Mengatur Sistem Penilaian</h2>
          <p className="text-xs text-slate-400">Simulasikan pengisian nilai sebagai Membership Chair atau Direktur Divisi.</p>
        </div>
        <div className="flex items-center space-x-2 shrink-0">
          <User size={14} className="text-slate-400" />
          <select value={simulatedRole} onChange={(e) => handleRoleChange(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-xs font-semibold text-white px-3 py-2 rounded-xl focus:outline-none focus:border-amber-400 cursor-pointer">
            <option value="membership-chair">🔐 Membership Chair (Admin)</option>
            {divisions.map((div) => (
              <option key={div.id} value={`director-${div.id}`}>👔 Director {div.code}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Month Selector */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex items-center space-x-2">
          <Calendar size={16} className="text-red-600" />
          <span className="text-sm font-bold text-slate-700">Periode Penilaian:</span>
        </div>
        <div className="flex items-center space-x-3">
          <select value={viewMonth} onChange={(e) => { setViewMonth(parseInt(e.target.value)); setSelectedOfficerId(null); }}
            className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer">
            {monthNames.map((name, i) => <option key={i + 1} value={i + 1}>{name}</option>)}
          </select>
          <select value={viewYear} onChange={(e) => { setViewYear(parseInt(e.target.value)); setSelectedOfficerId(null); }}
            className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer">
            {[2024, 2025, 2026, 2027].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <span className="text-xs text-slate-400 font-medium">
            {viewMonth === currentMonth && viewYear === currentYear ? '(Bulan Aktif)' : '(Arsip)'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Officer List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <div>
                <h3 className="font-bold text-slate-900">Daftar Officer & Manager</h3>
                <p className="text-xs text-slate-500">Pilih fungsionaris yang akan dinilai untuk {monthNames[viewMonth - 1]} {viewYear}.</p>
              </div>
              <select disabled={simulatedRole !== 'membership-chair'} value={selectedDivisionId}
                onChange={(e) => { setSelectedDivisionId(e.target.value); setSelectedOfficerId(null); }}
                className={`px-3 py-1.5 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 bg-slate-50 focus:outline-none ${simulatedRole !== 'membership-chair' ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}>
                {divisions.map((div) => <option key={div.id} value={div.id}>{div.name} ({div.code})</option>)}
              </select>
            </div>

            {activeDiv && divisionDirector && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Direktur Penilai</span>
                  <span className="font-bold text-slate-800 text-xs">{divisionDirector.name}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Akses</span>
                  <span className={`inline-flex items-center space-x-1 text-[10px] font-extrabold ${canEditDivision(selectedDivisionId) ? 'text-emerald-700 bg-emerald-100 border border-emerald-200' : 'text-amber-700 bg-amber-50 border border-amber-200'} px-2 py-0.5 rounded-full`}>
                    {canEditDivision(selectedDivisionId) ? 'Bisa Input' : 'View Only'}
                  </span>
                </div>
              </div>
            )}

            <div className="p-3 bg-red-50/50 border border-red-100/70 rounded-xl text-[11px] text-red-800 font-medium leading-relaxed">
              ℹ️ General Member bersifat bebas divisi, dapat berpartisipasi di semua agenda, dan tidak dimasukkan ke dalam daftar penilaian bulanan.
            </div>

            <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
              {gradableOfficers.length > 0 ? (
                gradableOfficers.map((officer) => {
                  const evalData = evaluations.find((e) =>
                    e.memberId === officer.id && e.month === viewMonth && e.year === viewYear && e.periodId === activePeriodId
                  );
                  const isCompleted = !!evalData;
                  const finalScore = isCompleted ? calculateWeightedScore(evalData.scores) : null;
                  return (
                    <div key={officer.id} onClick={() => handleSelectOfficer(officer)}
                      className={`p-3 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${selectedOfficerId === officer.id ? 'border-red-500 bg-red-50/40 shadow-xs' : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50/50'}`}>
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${selectedOfficerId === officer.id ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
                          <User size={16} />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-800 text-sm">{officer.name}</div>
                          <div className="text-[10px] text-slate-500">{officer.role} • NIM: {officer.nim}</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {isCompleted && finalScore !== null ? (
                          <div className="text-right">
                            <span className="text-[10px] font-bold text-slate-400 block">Skor</span>
                            <span className="text-xs font-extrabold text-red-600 bg-red-50 px-2 py-0.5 rounded-md border border-red-100">{Math.round(finalScore)} / 100</span>
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">Belum Dinilai</span>
                        )}
                        <div className="shrink-0">{isCompleted ? <CheckCircle size={16} className="text-emerald-500" /> : <div className="w-4 h-4 rounded-full border border-slate-300"></div>}</div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-400 text-xs font-medium">Tidak ada fungsionaris yang perlu dinilai di divisi ini.</div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Assessment Form */}
        <div className="lg:col-span-5">
          {selectedOfficerId ? (() => {
            const selectedOfficer = members.find((m) => m.id === selectedOfficerId);
            if (!selectedOfficer) return null;
            const hasEditRights = canEditDivision(selectedDivisionId);
            const evalData = evaluations.find((e) => e.memberId === selectedOfficer.id && e.month === viewMonth && e.year === viewYear && e.periodId === activePeriodId);
            return (
              <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
                <div className="flex items-start justify-between border-b border-slate-100 pb-3">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Menilai:</span>
                    <h3 className="font-bold text-slate-900 text-sm">{selectedOfficer.name}</h3>
                    <p className="text-[10px] text-slate-500">{selectedOfficer.role} • {activeDiv?.name} • {monthNames[viewMonth - 1]} {viewYear}</p>
                  </div>
                  <button onClick={() => setSelectedOfficerId(null)} className="text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer">Batal</button>
                </div>

                {!hasEditRights && (
                  <div className="p-3 bg-amber-50 border border-amber-100 text-amber-700 rounded-xl flex items-start space-x-2 text-[11px] leading-relaxed">
                    <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                    <div><strong>Akses Terbatas:</strong> Anda hanya memiliki hak akses <strong>Membaca (View Only)</strong>.</div>
                  </div>
                )}

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Nilai Akhir Terkalkulasi</span>
                    <span className="text-xl font-extrabold text-slate-900">{Math.round(currentWeightedAvg)} <span className="text-xs font-normal text-slate-400">/ 100</span></span>
                  </div>
                  <span className={`inline-flex text-[10px] font-bold px-2 py-0.5 rounded-md border ${performance.color}`}>{performance.label}</span>
                </div>

                <div className="space-y-4 pt-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 border-b border-slate-100 pb-1">
                    <span>Kategori KPI</span><span>Skor</span>
                  </div>
                  {kpis.map((kpi) => {
                    const currentVal = scores[kpi.id] || 80;
                    return (
                      <div key={kpi.id} className="space-y-1.5">
                        <div className="flex items-start justify-between text-xs font-bold text-slate-700">
                          <div className="max-w-[70%]">
                            <span>{kpi.name}</span>
                            <span className="text-[10px] text-slate-400 font-medium block">{kpi.description}</span>
                          </div>
                          <span className="text-red-600 bg-red-50 px-2 py-0.5 rounded-lg border border-red-100 text-[11px]">{currentVal} pts <span className="text-[9px] text-slate-400 font-medium">({kpi.weight}%)</span></span>
                        </div>
                        <input disabled={!hasEditRights} type="range" min="0" max="100" value={currentVal}
                          onChange={(e) => handleScoreChange(kpi.id, parseInt(e.target.value))}
                          className={`w-full h-1.5 bg-slate-100 rounded-lg appearance-none focus:outline-none ${hasEditRights ? 'accent-red-600 cursor-pointer' : 'cursor-not-allowed opacity-60'}`} />
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-1 pt-1">
                  <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                    <span>Catatan / Feedback</span><span className="text-[10px] text-slate-400 font-medium">(Optional)</span>
                  </label>
                  <textarea disabled={!hasEditRights} rows={3} placeholder="Masukkan catatan evaluasi..."
                    value={notes} onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-red-500 rounded-lg p-2.5 text-xs font-medium focus:outline-none" />
                </div>

                {evalData && (
                  <div className="flex items-center space-x-1 text-[10px] text-slate-400 font-medium">
                    <Calendar size={10} />
                    <span>Terakhir diperbarui {evalData.lastUpdated} oleh {evalData.updatedBy}</span>
                  </div>
                )}

                {hasEditRights && (
                  <button onClick={handleSave}
                    className="w-full py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-bold rounded-xl text-xs shadow-md transition-colors cursor-pointer flex items-center justify-center space-x-2">
                    <Save size={14} /><span>Simpan Evaluasi {monthNames[viewMonth - 1]} {viewYear}</span>
                  </button>
                )}
              </div>
            );
          })() : (
            <div className="bg-slate-50 border border-dashed border-slate-200 rounded-2xl p-8 text-center text-slate-400 text-xs flex flex-col items-center justify-center space-y-3 h-[400px]">
              <div className="p-3.5 bg-white rounded-2xl shadow-xs border border-slate-100 text-slate-400"><Sliders size={28} /></div>
              <div>
                <p className="font-semibold text-slate-700 text-sm">Formulir Penilaian Officer</p>
                <p className="max-w-[200px] mx-auto mt-1 text-slate-400 leading-normal">Pilih fungsionaris di daftar sebelah kiri untuk mulai mengisi nilai.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
