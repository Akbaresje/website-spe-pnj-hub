import React from 'react';
import { Users, Award, ShieldAlert, CheckCircle2, TrendingUp, HelpCircle } from 'lucide-react';
import { Member, Division, KPI, MonthlyEvaluation, Period } from '../data/mockData';

interface DashboardOverviewProps {
  members: Member[];
  divisions: Division[];
  kpis: KPI[];
  evaluations: MonthlyEvaluation[];
  periods: Period[];
  activePeriodId: string;
  currentMonth: number;
  currentYear: number;
  onNavigate: (tab: string) => void;
  onSelectDivision?: (divId: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  members,
  divisions,
  kpis,
  evaluations,
  periods,
  activePeriodId,
  currentMonth,
  currentYear,
  onNavigate,
  onSelectDivision,
}) => {
  const activePeriod = periods.find((p) => p.id === activePeriodId);
  const periodMembers = members.filter((m) => m.periodId === activePeriodId);

  const totalMembers = periodMembers.length;
  const officers = periodMembers.filter((m) => m.role !== 'General Member');
  const totalOfficers = officers.length;
  const activeOfficers = officers.filter((o) => o.status === 'Active').length;
  const registeredSPE = periodMembers.filter((m) => m.speId !== 'Not Registered').length;
  const spePercentage = totalMembers > 0 ? Math.round((registeredSPE / totalMembers) * 100) : 0;

  // Monthly evaluation stats
  const currentMonthEvals = evaluations.filter(
    (e) => e.periodId === activePeriodId && e.month === currentMonth && e.year === currentYear
  );
  const totalPossibleEvaluations = officers.filter((o) => o.role !== 'Director' && o.role !== 'President' && o.role !== 'Vice President').length;
  const completedEvaluations = currentMonthEvals.length;
  const evaluationCompletionRate = totalPossibleEvaluations > 0
    ? Math.round((completedEvaluations / totalPossibleEvaluations) * 100)
    : 0;

  // Calculate Weighted Score
  const calculateWeightedScore = (evalItem: MonthlyEvaluation) => {
    let totalScore = 0;
    let totalWeight = 0;
    kpis.forEach((kpi) => {
      const score = evalItem.scores[kpi.id] || 0;
      totalScore += score * (kpi.weight / 100);
      totalWeight += kpi.weight;
    });
    return totalWeight > 0 ? (totalScore / totalWeight) * 100 : 0;
  };

  const allScores = currentMonthEvals.map((e) => calculateWeightedScore(e));
  const averageScore = allScores.length > 0
    ? (allScores.reduce((sum, score) => sum + score, 0) / allScores.length).toFixed(1)
    : '0.0';

  // Division stats for current month
  const divisionStats = divisions.map((div) => {
    const divMembers = periodMembers.filter((m) => m.divisionId === div.id);
    const divOfficers = divMembers.filter((m) => m.role !== 'General Member');
    const divGradable = divOfficers.filter((o) => o.role !== 'Director');
    const divEvaluated = evaluations.filter(
      (e) => e.divisionId === div.id && e.periodId === activePeriodId && e.month === currentMonth && e.year === currentYear
    );
    const completionPercent = divGradable.length > 0 ? Math.round((divEvaluated.length / divGradable.length) * 100) : 100;
    const divScores = divEvaluated.map((e) => calculateWeightedScore(e));
    const divAvg = divScores.length > 0
      ? (divScores.reduce((sum, s) => sum + s, 0) / divScores.length).toFixed(1)
      : 'N/A';

    return {
      ...div,
      totalCount: divMembers.length,
      officersCount: divOfficers.length,
      gradedCount: divEvaluated.length,
      completionPercent,
      averageScore: divAvg,
    };
  });

  // Top performers current month
  const topPerformers = currentMonthEvals
    .map((e) => {
      const officer = members.find((m) => m.id === e.memberId);
      const score = calculateWeightedScore(e);
      return {
        id: e.id,
        name: officer ? officer.name : 'Unknown',
        division: divisions.find((d) => d.id === e.divisionId)?.name || 'Divisi',
        role: officer ? officer.role : 'Officer',
        score: Math.round(score),
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  // Ungraded officers for current month
  const ungradedOfficers = officers
    .filter((o) => o.role !== 'Director' && o.role !== 'President' && o.role !== 'Vice President')
    .filter((o) => !currentMonthEvals.some((e) => e.memberId === o.id));

  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  return (
    <div className="space-y-6">
      {/* Period & Month Banner */}
      <div className="bg-gradient-to-r from-red-950 via-red-900 to-red-950 text-white p-6 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center md:justify-between border border-red-900/30">
        <div className="space-y-2 mb-4 md:mb-0">
          <div className="inline-flex items-center space-x-2 bg-red-500/20 text-red-300 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase border border-red-500/30">
            {activePeriod?.name} • Evaluasi Bulan {monthNames[currentMonth - 1]} {currentYear}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Hello, SPE People! 👋</h1>
          <p className="text-red-200 max-w-xl text-sm md:text-base">
            Portal rekapitulasi anggota & evaluasi kinerja bulanan SPE PNJ. Data tersimpan otomatis per periode kepengurusan.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => onNavigate('membership')}
            className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-xl text-sm font-semibold transition-all shadow-lg hover:shadow-red-500/20 border border-red-400/20 cursor-pointer flex items-center justify-center space-x-2"
          >
            <Users size={16} />
            <span>Rekap Membership</span>
          </button>
          <button
            onClick={() => onNavigate('assessment')}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-sm font-semibold transition-all shadow-lg hover:shadow-amber-500/20 cursor-pointer flex items-center justify-center space-x-2"
          >
            <Award size={16} />
            <span>Input Penilaian</span>
          </button>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block">Total Anggota</span>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold text-slate-900">{totalMembers}</span>
              <span className="text-xs text-slate-400">orang</span>
            </div>
            <div className="text-xs text-slate-500 flex items-center space-x-1">
              <span className="text-red-600 font-semibold">{activeOfficers} / {totalOfficers}</span>
              <span>officer aktif</span>
            </div>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <Users size={22} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between">
          <div className="space-y-2 w-full">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block">Progres Penilaian {monthNames[currentMonth - 1]}</span>
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline space-x-1">
                <span className="text-3xl font-bold text-slate-900">{evaluationCompletionRate}%</span>
              </div>
              <span className="text-xs text-slate-400 font-medium">{completedEvaluations} / {totalPossibleEvaluations}</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-red-600 h-full rounded-full transition-all duration-500" style={{ width: `${evaluationCompletionRate}%` }}></div>
            </div>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl ml-3">
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between">
          <div className="space-y-2">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block">Rata-rata Skor {monthNames[currentMonth - 1]}</span>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold text-slate-900">{averageScore}</span>
              <span className="text-xs text-slate-400">/ 100</span>
            </div>
            <div className="text-xs text-slate-500 flex items-center space-x-1">
              <TrendingUp size={12} className="text-red-600 mr-0.5" />
              <span>Dari {completedEvaluations} evaluasi</span>
            </div>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-xl">
            <TrendingUp size={22} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between">
          <div className="space-y-2 w-full">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider block">Registrasi ID SPE</span>
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline space-x-1">
                <span className="text-3xl font-bold text-slate-900">{spePercentage}%</span>
              </div>
              <span className="text-xs text-slate-400 font-medium">{registeredSPE} / {totalMembers}</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-red-500 h-full rounded-full transition-all duration-500" style={{ width: `${spePercentage}%` }}></div>
            </div>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl ml-3">
            <ShieldAlert size={22} />
          </div>
        </div>
      </div>

      {/* Middle Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-lg">Rekap Keaktifan per Divisi — {monthNames[currentMonth - 1]} {currentYear}</h3>
              <p className="text-slate-500 text-xs">Overview jumlah anggota, penyelesaian evaluasi, dan rata-rata nilai divisi.</p>
            </div>
            <button onClick={() => onNavigate('reports')} className="text-xs font-semibold text-red-600 hover:text-red-500 hover:underline cursor-pointer">
              Lihat Analisis Detail
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {divisionStats.map((div) => (
              <div key={div.id} className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-center space-x-3 min-w-0">
                  <div className={`w-2.5 h-10 rounded-full bg-gradient-to-b ${div.color} shrink-0`} />
                  <div className="min-w-0">
                    <h4 className="font-semibold text-slate-800 text-sm truncate">{div.name}</h4>
                    <p className="text-xs text-slate-500">{div.totalCount} Anggota • {div.officersCount} Fungsionaris</p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-6">
                  <div className="text-left sm:text-right">
                    <span className="text-xs text-slate-500 block">Evaluasi Terisi</span>
                    <div className="flex items-center space-x-2 mt-0.5">
                      <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-red-500 h-full rounded-full" style={{ width: `${div.completionPercent}%` }}></div>
                      </div>
                      <span className="text-xs font-bold text-slate-700">{div.completionPercent}%</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500 block">Rata-rata Nilai</span>
                    <span className={`text-sm font-extrabold ${div.averageScore === 'N/A' ? 'text-slate-400' : 'text-red-700 bg-red-50 px-2 py-0.5 rounded-md border border-red-100'}`}>
                      {div.averageScore}
                    </span>
                  </div>
                  {onSelectDivision && (
                    <button
                      onClick={() => { onSelectDivision(div.id); onNavigate('assessment'); }}
                      className="px-2.5 py-1 text-xs font-semibold border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg text-slate-600 transition-colors cursor-pointer"
                    >
                      Buka
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          {/* Top Officers */}
          <div className="bg-gradient-to-br from-red-900 to-red-950 text-white p-5 rounded-2xl shadow-md border border-red-950 space-y-4">
            <div className="flex items-center space-x-2">
              <Award className="text-amber-400" size={20} />
              <h3 className="font-bold text-white text-md">Top Performer {monthNames[currentMonth - 1]} 🏆</h3>
            </div>
            {topPerformers.length > 0 ? (
              <div className="space-y-3">
                {topPerformers.map((perf, index) => (
                  <div key={perf.id} className="flex items-center justify-between p-2.5 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 transition-colors">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-6 h-6 rounded-full bg-amber-400 text-red-950 font-bold text-xs flex items-center justify-center">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-xs truncate max-w-[120px]">{perf.name}</h4>
                        <p className="text-[10px] text-red-300">{perf.division} • {perf.role}</p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-lg border border-amber-500/20">
                      {perf.score} pts
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-red-300 text-xs">Belum ada data evaluasi untuk bulan ini.</div>
            )}
          </div>

          {/* Pending Evaluations */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldAlert className="text-amber-500" size={18} />
                <h3 className="font-bold text-slate-900 text-sm">Belum Dinilai ({ungradedOfficers.length})</h3>
              </div>
              <button onClick={() => onNavigate('assessment')} className="text-[10px] font-bold text-red-600 hover:underline cursor-pointer">
                Input Nilai
              </button>
            </div>
            {ungradedOfficers.length > 0 ? (
              <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
                {ungradedOfficers.slice(0, 5).map((off) => (
                  <div key={off.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg border border-slate-100 transition-colors">
                    <div>
                      <h4 className="font-semibold text-xs text-slate-800">{off.name}</h4>
                      <p className="text-[10px] text-slate-500">{divisions.find((d) => d.id === off.divisionId)?.name || 'Divisi'}</p>
                    </div>
                    <span className="text-[10px] bg-amber-50 text-amber-700 font-medium px-2 py-0.5 rounded-full border border-amber-200">Pending</span>
                  </div>
                ))}
                {ungradedOfficers.length > 5 && (
                  <p className="text-center text-[11px] text-slate-400 font-medium">+ {ungradedOfficers.length - 5} officer lainnya</p>
                )}
              </div>
            ) : (
              <div className="text-center py-6 text-slate-400 text-xs flex flex-col items-center justify-center space-y-1">
                <CheckCircle2 size={24} className="text-emerald-500" />
                <span className="font-medium text-slate-600">Semua officer sudah dinilai!</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Guide Card */}
      <div className="bg-red-50 border border-red-100 rounded-2xl p-5 flex flex-col sm:flex-row items-start gap-4">
        <div className="p-2.5 bg-red-100 text-red-600 rounded-xl shrink-0 mt-0.5">
          <HelpCircle size={20} />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-red-950 text-sm">Cara Kerja Sistem Multi-Periode & Evaluasi Bulanan</h4>
          <p className="text-red-900 text-xs leading-relaxed">
            Setiap evaluasi terikat pada <strong>periode kepengurusan</strong> dan <strong>bulan tertentu</strong>. Data tersimpan otomatis di browser (localStorage) dan bisa bertahan bertahun-tahun. Saat regenerasi, buat periode baru dan data lama tetap tersimpan sebagai arsip. Direktur menilai Manager & Officer setiap bulan menggunakan kriteria KPI yang telah ditetapkan Membership Chair.
          </p>
        </div>
      </div>
    </div>
  );
};
