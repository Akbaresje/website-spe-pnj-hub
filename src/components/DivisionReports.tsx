import React, { useState } from 'react';
import { Award, AlertOctagon, ShieldCheck } from 'lucide-react';
import { Member, Division, KPI, MonthlyEvaluation, Period } from '../data/mockData';

interface DivisionReportsProps {
  members: Member[];
  divisions: Division[];
  kpis: KPI[];
  evaluations: MonthlyEvaluation[];
  periods: Period[];
  activePeriodId: string;
}

export const DivisionReports: React.FC<DivisionReportsProps> = ({
  members, divisions, kpis, evaluations, activePeriodId,
}) => {
  const [viewMonth, setViewMonth] = useState(1);
  const [viewYear, setViewYear] = useState(2026);

  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const periodMembers = members.filter((m) => m.periodId === activePeriodId);

  const calculateWeightedScore = (evalItem: MonthlyEvaluation) => {
    let totalScore = 0, totalWeight = 0;
    kpis.forEach((kpi) => {
      const score = evalItem.scores[kpi.id] || 0;
      totalScore += score * (kpi.weight / 100);
      totalWeight += kpi.weight;
    });
    return totalWeight > 0 ? (totalScore / totalWeight) * 100 : 0;
  };

  // Filter evaluations for selected month/year/period
  const monthEvals = evaluations.filter((e) => e.periodId === activePeriodId && e.month === viewMonth && e.year === viewYear);

  const divisionMetrics = divisions.map((div) => {
    const divMembers = periodMembers.filter((m) => m.divisionId === div.id);
    const divOfficers = divMembers.filter((m) => m.role !== 'General Member');
    const divGradable = divOfficers.filter((o) => o.role !== 'Director');
    const divEvaluated = monthEvals.filter((e) => e.divisionId === div.id);
    const completionPercent = divGradable.length > 0 ? Math.round((divEvaluated.length / divGradable.length) * 100) : 100;
    const divScores = divEvaluated.map((e) => calculateWeightedScore(e));
    const averageScoreVal = divScores.length > 0 ? divScores.reduce((sum, s) => sum + s, 0) / divScores.length : 0;
    const director = periodMembers.find((m) => m.divisionId === div.id && m.role === 'Director');
    return { ...div, totalCount: divMembers.length, officersCount: divOfficers.length, gradableCount: divGradable.length, completedCount: divEvaluated.length, completionPercent, averageScore: averageScoreVal, directorName: director?.name || 'TBD' };
  });

  const ratedOfficers = monthEvals.map((e) => {
    const officer = members.find((m) => m.id === e.memberId);
    return { id: e.id, name: officer?.name || 'Unknown', division: divisions.find((d) => d.id === e.divisionId)?.name || 'Divisi', role: officer?.role || 'Officer', score: Math.round(calculateWeightedScore(e)) };
  }).sort((a, b) => b.score - a.score);

  const topRated = ratedOfficers.slice(0, 5);
  const concerns = ratedOfficers.filter((o) => o.score < 75);
  const directorsWithPending = divisionMetrics.filter((m) => m.completionPercent < 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Analisis & Laporan Divisi</h1>
          <p className="text-slate-500 text-sm">Bandingkan performa divisi dan tindak lanjuti hasil evaluasi fungsionaris.</p>
        </div>
        <div className="flex items-center space-x-3">
          <select value={viewMonth} onChange={(e) => setViewMonth(parseInt(e.target.value))}
            className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer shadow-sm">
            {monthNames.map((name, i) => <option key={i + 1} value={i + 1}>{name}</option>)}
          </select>
          <select value={viewYear} onChange={(e) => setViewYear(parseInt(e.target.value))}
            className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 focus:outline-none focus:border-red-500 cursor-pointer shadow-sm">
            {[2024, 2025, 2026, 2027].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 lg:col-span-8 space-y-5">
          <div>
            <h3 className="font-bold text-slate-900">Perbandingan Performa Divisi — {monthNames[viewMonth - 1]} {viewYear}</h3>
            <p className="text-slate-500 text-xs">Visualisasi perbandingan nilai rata-rata divisi dan tingkat penyelesaian penilaian.</p>
          </div>
          <div className="space-y-4">
            {divisionMetrics.map((div) => {
              const barWidth = div.averageScore > 0 ? (div.averageScore / 100) * 100 : 0;
              return (
                <div key={div.id} className="space-y-1.5 p-3 hover:bg-slate-50 rounded-xl transition-all border border-transparent hover:border-slate-100">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <div className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full bg-gradient-to-r ${div.color}`}></div>
                      <span className="font-bold text-slate-800 text-xs">{div.name} ({div.code})</span>
                    </div>
                    <div className="flex items-center space-x-4 text-[11px] font-medium text-slate-500">
                      <span>Dir: <strong className="text-slate-700">{div.directorName}</strong></span>
                      <span>Rata-rata: <strong className="text-red-600">{div.averageScore > 0 ? div.averageScore.toFixed(1) : 'N/A'}</strong></span>
                      <span>Progress: <strong className="text-emerald-600">{div.completionPercent}%</strong></span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden flex">
                    <div className="bg-red-600 h-full rounded-full transition-all duration-500" style={{ width: `${barWidth}%` }}></div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium block">{div.completedCount} dari {div.gradableCount} fungsionaris selesai dinilai.</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Status Penilaian Direktur</h3>
            <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded-full font-bold text-slate-500">Monitoring</span>
          </div>
          <p className="text-slate-500 text-xs">Direktur yang fungsionarisnya belum selesai dinilai untuk {monthNames[viewMonth - 1]} {viewYear}.</p>
          <div className="space-y-3">
            {directorsWithPending.length > 0 ? (
              directorsWithPending.map((div) => {
                const pendingCount = div.gradableCount - div.completedCount;
                return (
                  <div key={div.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                    <h4 className="font-bold text-slate-800 text-xs">{div.directorName}</h4>
                    <p className="text-[10px] text-slate-400">Director {div.code} • {pendingCount} Pending</p>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mt-1">
                      <div className="bg-amber-500 h-full" style={{ width: `${div.completionPercent}%` }}></div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs flex flex-col items-center justify-center space-y-2">
                <ShieldCheck size={28} className="text-emerald-500" />
                <span className="font-semibold text-slate-700">Luar Biasa!</span>
                <span className="max-w-[150px] leading-normal">Seluruh direktur telah melengkapi penilaian {monthNames[viewMonth - 1]}.</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div className="flex items-center space-x-2">
            <Award className="text-amber-500" size={18} />
            <h3 className="font-bold text-slate-900 text-sm">Top Performer {monthNames[viewMonth - 1]} {viewYear} 🌟</h3>
          </div>
          <div className="space-y-2">
            {topRated.length > 0 ? (
              topRated.map((officer, index) => (
                <div key={officer.id} className="p-3 bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-xl flex items-center justify-between transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-red-100 text-red-700 font-extrabold text-xs rounded-full flex items-center justify-center">{index + 1}</div>
                    <div>
                      <h4 className="font-semibold text-xs text-slate-800">{officer.name}</h4>
                      <p className="text-[10px] text-slate-500">{officer.role} • {officer.division}</p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-lg">{officer.score} pts</span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs">Belum ada fungsionaris yang selesai dinilai.</div>
            )}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
          <div className="flex items-center space-x-2">
            <AlertOctagon className="text-red-500" size={18} />
            <h3 className="font-bold text-slate-900 text-sm">Daftar Merah / Tindak Lanjut ⚠️</h3>
          </div>
          <p className="text-slate-500 text-xs">Fungsionaris dengan skor total di bawah 75 untuk {monthNames[viewMonth - 1]} {viewYear}.</p>
          <div className="space-y-2">
            {concerns.length > 0 ? (
              concerns.map((officer) => (
                <div key={officer.id} className="p-3 bg-red-50/50 border border-red-100 hover:bg-red-50 rounded-xl flex items-center justify-between transition-colors">
                  <div>
                    <h4 className="font-semibold text-xs text-slate-800">{officer.name}</h4>
                    <p className="text-[10px] text-slate-500">{officer.role} • {officer.division}</p>
                  </div>
                  <span className="text-xs font-extrabold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-lg">{officer.score} pts</span>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs flex flex-col items-center justify-center space-y-2">
                <ShieldCheck size={28} className="text-emerald-500" />
                <span className="font-semibold text-slate-700">Aman Terkendali!</span>
                <span className="max-w-[200px] leading-normal text-center">Tidak ada fungsionaris dengan skor di bawah 75.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
