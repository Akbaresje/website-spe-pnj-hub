import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Award,
  SlidersHorizontal,
  BarChart3,
  Menu,
  X,
  LogOut,
  FolderLock,
  ChevronDown,
  CalendarDays,
  Trash2,
  UserCog,
} from 'lucide-react';

import {
  Member,
  Division,
  KPI,
  MonthlyEvaluation,
  Period,
  JourneyEvent,
  AssessmentSettings,
  INITIAL_DIVISIONS,
  INITIAL_KPIS,
  INITIAL_MEMBERS,
  INITIAL_EVALUATIONS,
  INITIAL_PERIODS,
  INITIAL_EVENTS,
  INITIAL_SETTINGS,
} from './data/mockData';

import {
  saveMemberToFirestore,
  deleteMemberFromFirestore,
  subscribeMembers,
  saveKpiToFirestore,
  deleteKpiFromFirestore,
  subscribeKpis,
  saveEvaluationToFirestore,
  deleteEvaluationFromFirestore,
  subscribeEvaluations,
  savePeriodToFirestore,
  deletePeriodFromFirestore,
  subscribePeriods,
  saveJourneyEventToFirestore,
  deleteJourneyEventFromFirestore,
  subscribeJourneyEvents,
  saveSettingsToFirestore,
  subscribeSettings,
  seedInitialData,
} from './firebase/firestoreService';

import { DashboardOverview } from './components/DashboardOverview';
import { MembershipDirectory } from './components/MembershipDirectory';
import { AssessmentSystem } from './components/AssessmentSystem';
import { KpiConfiguration } from './components/KpiConfiguration';
import { DivisionReports } from './components/DivisionReports';
import { JourneyPlan } from './components/JourneyPlan';
import { LoginPage } from './components/LoginPage';
import { PendingApprovalPage } from './components/PendingApprovalPage';
import { UserManagement } from './components/UserManagement';
import { EnvWarningPage } from './components/EnvWarningPage';
import { subscribeAuthState, logoutUser, UserProfile } from './firebase/authService';
import { isFirebaseConfigured } from './firebase/config';
import { User as FirebaseUser } from 'firebase/auth';

export default function App() {
  // State - data starts empty and gets filled from Firestore
  const [members, setMembers] = useState<Member[]>([]);
  const [divisions] = useState<Division[]>(INITIAL_DIVISIONS); // Divisions are static
  const [kpis, setKpis] = useState<KPI[]>([]);
  const [evaluations, setEvaluations] = useState<MonthlyEvaluation[]>([]);
  const [periods, setPeriods] = useState<Period[]>([]);
  const [journeyEvents, setJourneyEvents] = useState<JourneyEvent[]>([]);
  const [settings, setSettings] = useState<AssessmentSettings>(INITIAL_SETTINGS);

  const [activePeriodId, setActivePeriodId] = useState<string>(() => {
    const saved = localStorage.getItem('spe_pnj_active_period');
    return saved || 'period-2025-2026';
  });

  const [currentMonth] = useState<number>(new Date().getMonth() + 1);
  const [currentYear] = useState<number>(new Date().getFullYear());

  const [activeTab, setActiveTab] = useState<string>('overview');
  const [selectedDivisionId, setSelectedDivisionId] = useState<string>('div-membership');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [showPeriodModal, setShowPeriodModal] = useState(false);

  // Loading & Sync states
  const [isLoading, setIsLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<'syncing' | 'synced' | 'error'>('syncing');

  // Auth states
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Subscribe to auth state changes
  useEffect(() => {
    const unsub = subscribeAuthState((user, profile) => {
      setAuthUser(user);
      setUserProfile(profile);
      setAuthChecking(false);
    });
    return unsub;
  }, []);

  // Persist active period selection to localStorage (UI preference, not data)
  useEffect(() => { localStorage.setItem('spe_pnj_active_period', activePeriodId); }, [activePeriodId]);

  // ========================================
  // FIREBASE FIRESTORE SUBSCRIPTIONS
  // Subscribe to real-time updates from cloud database
  // ========================================
  useEffect(() => {
    let loadedCount = 0;
    const totalSubscriptions = 6;

    const checkLoaded = () => {
      loadedCount++;
      if (loadedCount === totalSubscriptions) {
        setIsLoading(false);
        setSyncStatus('synced');
      }
    };

    // Subscribe to all collections
    const unsubMembers = subscribeMembers(async (data) => {
      // If first load and Firestore is empty → seed initial data
      if (data.length === 0 && loadedCount === 0) {
        try {
          await seedInitialData(INITIAL_MEMBERS, INITIAL_KPIS, INITIAL_PERIODS, INITIAL_EVALUATIONS, INITIAL_EVENTS, INITIAL_SETTINGS);
        } catch (err) {
          console.error('Failed to seed initial data:', err);
          setSyncStatus('error');
        }
      } else {
        setMembers(data);
      }
      if (loadedCount < totalSubscriptions) checkLoaded();
    });

    const unsubKpis = subscribeKpis((data) => {
      if (data.length > 0) setKpis(data);
      if (loadedCount < totalSubscriptions) checkLoaded();
    });

    const unsubEvaluations = subscribeEvaluations((data) => {
      setEvaluations(data);
      if (loadedCount < totalSubscriptions) checkLoaded();
    });

    const unsubPeriods = subscribePeriods((data) => {
      if (data.length > 0) setPeriods(data);
      if (loadedCount < totalSubscriptions) checkLoaded();
    });

    const unsubJourney = subscribeJourneyEvents((data) => {
      setJourneyEvents(data);
      if (loadedCount < totalSubscriptions) checkLoaded();
    });

    const unsubSettings = subscribeSettings((data) => {
      if (data) setSettings(data);
      if (loadedCount < totalSubscriptions) checkLoaded();
    });

    // Cleanup subscriptions on unmount
    return () => {
      unsubMembers();
      unsubKpis();
      unsubEvaluations();
      unsubPeriods();
      unsubJourney();
      unsubSettings();
    };
  }, []);

  // Auto-update Officer/Manager status based on threshold
  // Runs whenever evaluations, kpis, or settings change
  useEffect(() => {
    const calculateWeightedScore = (evalItem: MonthlyEvaluation) => {
      let totalScore = 0, totalWeight = 0;
      kpis.forEach((kpi) => {
        const score = evalItem.scores[kpi.id] || 0;
        totalScore += score * (kpi.weight / 100);
        totalWeight += kpi.weight;
      });
      return totalWeight > 0 ? (totalScore / totalWeight) * 100 : 0;
    };

    setMembers((prev) => {
      let hasChange = false;
      const updated = prev.map((member) => {
        // Only auto-update Officer & Manager
        if (member.role !== 'Officer' && member.role !== 'Manager') return member;

        // Get all evaluations for this member in their active period
        const memberEvals = evaluations.filter((e) => e.memberId === member.id && e.periodId === member.periodId);
        if (memberEvals.length === 0) return member;

        let finalScore = 0;
        if (settings.evaluationMode === 'latest') {
          // Get the latest evaluation by year, then month
          const sorted = [...memberEvals].sort((a, b) => (b.year - a.year) || (b.month - a.month));
          finalScore = calculateWeightedScore(sorted[0]);
        } else {
          // Average across all evaluations
          const allScores = memberEvals.map(calculateWeightedScore);
          finalScore = allScores.reduce((sum, s) => sum + s, 0) / allScores.length;
        }

        const newStatus: Member['status'] = finalScore < settings.minimumScore ? 'Inactive' : 'Active';
        if (newStatus !== member.status) {
          hasChange = true;
          return { ...member, status: newStatus };
        }
        return member;
      });
      return hasChange ? updated : prev;
    });
  }, [evaluations, kpis, settings]);

  // Wrapper to indicate sync state during writes
  const withSync = async (fn: () => Promise<void>) => {
    setSyncStatus('syncing');
    try {
      await fn();
      setSyncStatus('synced');
    } catch (err) {
      console.error('Firestore write error:', err);
      setSyncStatus('error');
      alert('Gagal menyimpan ke cloud database. Cek koneksi internet & coba lagi.');
    }
  };

  // Member Handlers - WRITE TO FIRESTORE (auto-syncs to all devices)
  const handleAddMember = (newMem: Omit<Member, 'id' | 'joinDate'>) => {
    const today = new Date().toISOString().split('T')[0];
    const createdMember: Member = { ...newMem, id: `m-${Date.now()}`, joinDate: today };
    withSync(() => saveMemberToFirestore(createdMember));
  };

  const handleEditMember = (updatedMem: Member) => {
    withSync(() => saveMemberToFirestore(updatedMem));
  };

  const handleDeleteMember = (id: string) => {
    withSync(async () => {
      await deleteMemberFromFirestore(id);
      // Also delete all evaluations belonging to this member
      const memberEvals = evaluations.filter((e) => e.memberId === id);
      await Promise.all(memberEvals.map((e) => deleteEvaluationFromFirestore(e.id)));
    });
  };

  // Evaluation Handler
  const handleSaveEvaluation = (newEval: Omit<MonthlyEvaluation, 'id' | 'lastUpdated'>) => {
    const today = new Date().toISOString().split('T')[0];
    const existing = evaluations.find(
      (e) => e.memberId === newEval.memberId && e.month === newEval.month && e.year === newEval.year && e.periodId === newEval.periodId
    );
    const evalToSave: MonthlyEvaluation = existing
      ? { ...existing, scores: newEval.scores, notes: newEval.notes, lastUpdated: today, updatedBy: newEval.updatedBy }
      : { ...newEval, id: `e-${Date.now()}`, lastUpdated: today };
    withSync(() => saveEvaluationToFirestore(evalToSave));
  };

  // KPI Handlers
  const handleAddKpi = (newKpi: Omit<KPI, 'id'>) => {
    const createdKpi: KPI = { ...newKpi, id: `kpi-${Date.now()}` };
    withSync(() => saveKpiToFirestore(createdKpi));
  };

  const handleEditKpi = (updatedKpi: KPI) => {
    withSync(() => saveKpiToFirestore(updatedKpi));
  };

  const handleDeleteKpi = (id: string) => {
    withSync(async () => {
      await deleteKpiFromFirestore(id);
      // Clean up score field from all evaluations
      const updatesNeeded = evaluations.filter((e) => e.scores[id] !== undefined);
      await Promise.all(updatesNeeded.map((e) => {
        const scoresCopy = { ...e.scores };
        delete scoresCopy[id];
        return saveEvaluationToFirestore({ ...e, scores: scoresCopy });
      }));
    });
  };

  // Settings Handler
  const handleUpdateSettings = (newSettings: AssessmentSettings) => {
    withSync(() => saveSettingsToFirestore(newSettings));
  };

  // Journey Events Handlers
  const handleAddJourneyEvent = (newEvent: Omit<JourneyEvent, 'id'>) => {
    const created: JourneyEvent = { ...newEvent, id: `ev-${Date.now()}` };
    withSync(() => saveJourneyEventToFirestore(created));
  };

  const handleDeleteJourneyEvent = (id: string) => {
    withSync(() => deleteJourneyEventFromFirestore(id));
  };

  // Period Handler
  const handleCreatePeriod = (name: string, yearStart: number, yearEnd: number) => {
    const newPeriod: Period = {
      id: `period-${yearStart}-${yearEnd}`,
      name,
      yearStart,
      yearEnd,
      isActive: true,
      description: `Periode kepengurusan ${yearStart}/${yearEnd}`,
    };
    withSync(async () => {
      // Deactivate all existing periods
      await Promise.all(periods.map((p) => savePeriodToFirestore({ ...p, isActive: false })));
      // Save new period
      await savePeriodToFirestore(newPeriod);
      setActivePeriodId(newPeriod.id);
      setShowPeriodModal(false);
      alert(`Periode baru "${name}" berhasil dibuat dan diaktifkan!`);
    });
  };

  const handleDeletePeriod = (periodId: string) => {
    if (periods.length <= 1) {
      alert('Tidak dapat menghapus kabinet terakhir! Anda harus menyisakan minimal satu kabinet/periode.');
      return;
    }

    if (confirm(`⚠️ PERINGATAN: Menghapus kabinet ini akan menghapus permanen seluruh anggota, evaluasi, dan kalender acara yang terdaftar di kabinet tersebut. Lanjutkan?`)) {
      withSync(async () => {
        // Delete period itself
        await deletePeriodFromFirestore(periodId);
        // Delete all members in this period
        const periodMembers = members.filter((m) => m.periodId === periodId);
        await Promise.all(periodMembers.map((m) => deleteMemberFromFirestore(m.id)));
        // Delete all evaluations in this period
        const periodEvals = evaluations.filter((e) => e.periodId === periodId);
        await Promise.all(periodEvals.map((e) => deleteEvaluationFromFirestore(e.id)));
        // Delete all journey events in this period
        const periodEvents = journeyEvents.filter((ev) => ev.periodId === periodId);
        await Promise.all(periodEvents.map((ev) => deleteJourneyEventFromFirestore(ev.id)));

        const remaining = periods.filter((p) => p.id !== periodId);
        if (remaining.length > 0) setActivePeriodId(remaining[0].id);
        setShowPeriodModal(false);
        alert('Kabinet dan semua relasi datanya berhasil dihapus secara bersih!');
      });
    }
  };

  const activePeriod = periods.find((p) => p.id === activePeriodId);
  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  // Calculate membership addition Month-over-Month data for the active period
  const activeMembers = members.filter((m) => m.periodId === activePeriodId);
  const getGrowthData = () => {
    const growthMap: Record<string, number> = {
      'Jan': 0, 'Feb': 0, 'Mar': 0, 'Apr': 0, 'Mei': 0, 'Jun': 0,
      'Jul': 0, 'Agu': 0, 'Sep': 0, 'Okt': 0, 'Nov': 0, 'Des': 0
    };
    activeMembers.forEach((m) => {
      if (m.joinDate) {
        const monthNum = parseInt(m.joinDate.split('-')[1]);
        if (monthNum >= 1 && monthNum <= 12) {
          const shortMonth = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][monthNum - 1];
          growthMap[shortMonth] += 1;
        }
      }
    });
    return Object.entries(growthMap).map(([month, count]) => ({ month, count }));
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <DashboardOverview
              members={members}
              divisions={divisions}
              kpis={kpis}
              evaluations={evaluations}
              periods={periods}
              activePeriodId={activePeriodId}
              currentMonth={currentMonth}
              currentYear={currentYear}
              onNavigate={(tab) => setActiveTab(tab)}
              onSelectDivision={(divId) => setSelectedDivisionId(divId)}
            />

            {/* Membership Addition Month-over-Month Chart */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 space-y-4">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Grafik Penambahan Membership SPE PNJ (Bulan ke Bulan)</h3>
                <p className="text-slate-500 text-xs">Menunjukkan tren pertambahan anggota baru pada Kabinet aktif.</p>
              </div>

              <div className="flex items-end justify-between h-48 pt-6 border-b border-slate-100 px-4">
                {getGrowthData().map(({ month, count }) => {
                  const maxCount = Math.max(...getGrowthData().map((d) => d.count), 1);
                  const barHeight = Math.max((count / maxCount) * 80, 5); // min 5% height for visibility

                  return (
                    <div key={month} className="flex flex-col items-center flex-1 group">
                      <span className="text-[10px] font-extrabold text-red-700 opacity-0 group-hover:opacity-100 transition-opacity mb-1">
                        {count} orang
                      </span>
                      <div
                        style={{ height: `${barHeight}%` }}
                        className="w-8 sm:w-10 bg-gradient-to-t from-red-800 to-red-600 rounded-t-md hover:from-red-600 hover:to-red-500 transition-all shadow-md group-hover:shadow-red-500/20"
                      ></div>
                      <span className="text-[10px] font-bold text-slate-500 mt-2">{month}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      case 'membership':
        return (
          <MembershipDirectory
            members={members}
            divisions={divisions}
            periods={periods}
            activePeriodId={activePeriodId}
            onAddMember={handleAddMember}
            onEditMember={handleEditMember}
            onDeleteMember={handleDeleteMember}
          />
        );
      case 'assessment':
        return (
          <AssessmentSystem
            members={members}
            divisions={divisions}
            kpis={kpis}
            evaluations={evaluations}
            activePeriodId={activePeriodId}
            currentMonth={currentMonth}
            currentYear={currentYear}
            onSaveEvaluation={handleSaveEvaluation}
            selectedDivisionId={selectedDivisionId}
            setSelectedDivisionId={setSelectedDivisionId}
          />
        );
      case 'kpi':
        return <KpiConfiguration kpis={kpis} settings={settings} onAddKpi={handleAddKpi} onEditKpi={handleEditKpi} onDeleteKpi={handleDeleteKpi} onUpdateSettings={handleUpdateSettings} />;
      case 'reports':
        return (
          <DivisionReports
            members={members}
            divisions={divisions}
            kpis={kpis}
            evaluations={evaluations}
            periods={periods}
            activePeriodId={activePeriodId}
          />
        );
      case 'journey':
        return (
          <JourneyPlan
            members={members}
            divisions={divisions}
            journeyEvents={journeyEvents}
            activePeriodId={activePeriodId}
            onAddEvent={handleAddJourneyEvent}
            onDeleteEvent={handleDeleteJourneyEvent}
          />
        );
      case 'users':
        return <UserManagement divisions={divisions} currentUserUid={authUser!.uid} />;
      default:
        return <div>Tab tidak ditemukan.</div>;
    }
  };

  // Show env warning if Firebase config is missing
  if (!isFirebaseConfigured) {
    return <EnvWarningPage />;
  }

  // Show loading while checking auth state
  if (authChecking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-950 via-red-900 to-slate-950 flex items-center justify-center p-6">
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 max-w-md w-full text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 mx-auto bg-white rounded-2xl flex items-center justify-center p-2 shadow-xl">
            <img src="/spe-logo.png" alt="SPE International" className="w-full h-full object-contain" />
          </div>
          <p className="text-red-200 text-xs font-medium">Memeriksa sesi login...</p>
          <div className="flex justify-center space-x-1.5">
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
          </div>
        </div>
      </div>
    );
  }

  // Not logged in → show login page
  if (!authUser || !userProfile) {
    return <LoginPage />;
  }

  // Logged in but not approved → show pending page
  if (!userProfile.approved) {
    return <PendingApprovalPage profile={userProfile} />;
  }

  // Show loading screen while initial data is being fetched from Firestore
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-950 via-red-900 to-slate-950 flex items-center justify-center p-6">
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8 max-w-md w-full text-center space-y-5 shadow-2xl">
          <div className="w-16 h-16 mx-auto bg-white rounded-2xl flex items-center justify-center p-2 shadow-xl">
            <img src="/spe-logo.png" alt="SPE International" className="w-full h-full object-contain" />
          </div>
          <div className="space-y-2">
            <h2 className="text-white font-extrabold text-lg tracking-tight">SPE Hub</h2>
            <p className="text-red-200 text-xs font-medium">Memuat database dari cloud...</p>
          </div>
          <div className="flex justify-center space-x-1.5 pt-2">
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
            <span className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
          </div>
          <p className="text-[10px] text-red-300/80 font-medium pt-2 border-t border-white/10">
            Pertama kali load mungkin agak lama, sedang menyiapkan data awal.
          </p>
        </div>
      </div>
    );
  }

  // At this point, userProfile is guaranteed to be non-null (early returns above)
  const allNavItems = [
    { id: 'overview', name: 'Dashboard Overview', icon: LayoutDashboard, roles: ['admin', 'director', 'member'] },
    { id: 'membership', name: 'Rekap Membership', icon: Users, roles: ['admin', 'director', 'member'] },
    { id: 'assessment', name: 'Penilaian Officer', icon: Award, roles: ['admin', 'director'] },
    { id: 'kpi', name: 'Sistem Kriteria KPI', icon: SlidersHorizontal, roles: ['admin'] },
    { id: 'reports', name: 'Analisis & Laporan', icon: BarChart3, roles: ['admin', 'director'] },
    { id: 'journey', name: 'Journey Plan', icon: CalendarDays, roles: ['admin', 'director'] },
    { id: 'users', name: 'Manajemen User', icon: UserCog, roles: ['admin'] },
  ];
  const navItems = allNavItems.filter((item) => item.roles.includes(userProfile.role));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-800 selection:bg-red-700 selection:text-white">
      {/* Mobile Top Bar */}
      <header className="md:hidden bg-gradient-to-r from-red-950 via-red-900 to-red-950 text-white p-4 flex items-center justify-between sticky top-0 z-40 shadow-md border-b border-red-950">
        <div className="flex items-center space-x-2.5">
          {/* SPE International Logo */}
          <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center p-1 shadow-md overflow-hidden">
            <img src="/spe-logo.png" alt="SPE International" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="font-extrabold text-sm tracking-tight block">SPE Hub</span>
            <span className="text-[10px] text-red-200 block font-medium">Politeknik Negeri Jakarta</span>
          </div>
        </div>
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 hover:bg-red-950 rounded-lg text-red-200 transition-colors cursor-pointer">
          {sidebarOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-950 text-white border-r border-slate-900 flex flex-col justify-between transform transition-transform duration-300 ease-in-out shadow-2xl md:relative md:transform-none md:shadow-none shrink-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 space-y-7">
          {/* Logo with SPE International Branding */}
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center p-1 shadow-lg shadow-red-700/10 overflow-hidden">
              <img src="/spe-logo.png" alt="SPE International" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight leading-tight">SPE Hub</h1>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wide">POLITEKNIK NEGERI JAKARTA</p>
            </div>
          </div>

          {/* Period Selector */}
          <div className="bg-red-950/50 p-3 rounded-xl border border-red-900/50 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Periode Aktif</span>
              <button onClick={() => setShowPeriodModal(true)} className="text-[10px] text-red-400 hover:text-white cursor-pointer">+ Baru</button>
            </div>
            <button onClick={() => setShowPeriodModal(true)} className="w-full flex items-center justify-between bg-red-900/30 hover:bg-red-900/50 border border-red-900 rounded-lg px-3 py-2 transition-colors cursor-pointer">
              <div className="text-left">
                <span className="text-xs font-bold text-white block truncate">{activePeriod?.name || 'Pilih Periode'}</span>
                <span className="text-[10px] text-red-300 block">{monthNames[currentMonth - 1]} {currentYear}</span>
              </div>
              <ChevronDown size={14} className="text-red-400" />
            </button>
          </div>

          {/* User Profile */}
          <div className="bg-red-950/50 p-3.5 rounded-xl border border-red-900/50 flex items-center space-x-3">
            <div className="w-9 h-9 bg-red-600/30 text-red-400 rounded-full flex items-center justify-center font-bold text-sm shrink-0">
              {userProfile!.displayName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-bold text-xs text-slate-100 block truncate">{userProfile!.displayName}</span>
              <span className={`text-[10px] block truncate font-bold uppercase tracking-wider ${userProfile!.role === 'admin' ? 'text-amber-400' : userProfile!.role === 'director' ? 'text-red-300' : 'text-slate-400'}`}>
                {userProfile!.role}
              </span>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1.5 pt-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                  className={`w-full px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide flex items-center space-x-3 transition-all cursor-pointer border ${isActive ? 'bg-gradient-to-r from-red-700 to-red-600 text-white border-red-500 shadow-lg shadow-red-700/20' : 'text-slate-400 border-transparent hover:text-white hover:bg-red-950/30'}`}
                >
                  <Icon size={16} className={isActive ? 'text-white' : 'text-slate-400'} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-slate-900 space-y-4">
          <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-bold tracking-wider uppercase">
            <FolderLock size={12} />
            <span>Sistem Aman & Privat</span>
          </div>
          <div className="text-[9px] text-slate-500 font-medium leading-relaxed">
            ☁️ Data tersimpan di <span className="text-red-400 font-bold">Cloud Firestore</span>. Bisa diakses dari device manapun.
          </div>
          <button
            onClick={() => { if (confirm('Yakin ingin keluar dari portal SPE Hub?')) { logoutUser(); } }}
            className="w-full py-2 bg-red-950/50 hover:bg-red-900 hover:text-white border border-red-900 rounded-xl text-[10px] font-bold text-red-400 flex items-center justify-center space-x-1.5 transition-all cursor-pointer"
          >
            <LogOut size={12} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Backdrop */}
      {sidebarOpen && (
        <div onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-40 bg-slate-950/45 backdrop-blur-xs md:hidden"></div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 max-w-7xl mx-auto w-full">
        {/* Desktop Top Bar */}
        <div className="hidden md:flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-medium">Society of Petroleum Engineers</span>
            <span className="text-xs text-slate-300">•</span>
            <span className="text-xs text-slate-400 font-medium">Politeknik Negeri Jakarta Chapter</span>
          </div>
          <div className={`flex items-center space-x-2.5 px-3 py-1.5 rounded-full border shadow-xs ${syncStatus === 'synced' ? 'bg-emerald-50 border-emerald-100' : syncStatus === 'syncing' ? 'bg-amber-50 border-amber-100' : 'bg-red-50 border-red-100'}`}>
            <span className={`w-2 h-2 rounded-full ${syncStatus === 'synced' ? 'bg-emerald-500' : syncStatus === 'syncing' ? 'bg-amber-500 animate-pulse' : 'bg-red-500'}`}></span>
            <span className={`text-xs font-bold ${syncStatus === 'synced' ? 'text-emerald-700' : syncStatus === 'syncing' ? 'text-amber-700' : 'text-red-700'}`}>
              {syncStatus === 'synced' ? '☁️ Cloud Tersinkron' : syncStatus === 'syncing' ? 'Menyinkronkan...' : '⚠️ Error Koneksi'}
            </span>
          </div>
        </div>

        {/* Active Tab */}
        <div className="animate-fade-in">{renderTabContent()}</div>
      </main>

      {/* Period Modal with Hapus Kabinet Button */}
      {showPeriodModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Kelola Periode Kepengurusan</h3>
            <div className="space-y-3">
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {periods.map((period) => (
                  <div key={period.id}
                    className={`p-3 rounded-xl border transition-all ${activePeriodId === period.id ? 'border-red-500 bg-red-50/50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="flex items-center justify-between">
                      <span onClick={() => { setActivePeriodId(period.id); setShowPeriodModal(false); }} className="font-bold text-sm text-slate-800 cursor-pointer">{period.name}</span>
                      <div className="flex items-center space-x-2">
                        {period.isActive && <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-full font-bold">Aktif</span>}
                        
                        {/* Hapus Kabinet Button */}
                        <button
                          onClick={() => handleDeletePeriod(period.id)}
                          className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer"
                          title="Hapus Kabinet beserta Seluruh Anggota"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-500 block">{period.yearStart}-{period.yearEnd} • {period.description}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-100 pt-3 space-y-2">
                <p className="text-xs font-bold text-slate-500">Buat Periode Baru (Regenerasi)</p>
                <div className="grid grid-cols-3 gap-2">
                  <input id="new-period-name" type="text" placeholder="Nama Kabinet" className="col-span-3 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-red-500" />
                  <input id="new-period-start" type="number" placeholder="Mulai" defaultValue={new Date().getFullYear()} className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-red-500" />
                  <input id="new-period-end" type="number" placeholder="Selesai" defaultValue={new Date().getFullYear() + 1} className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold focus:outline-none focus:border-red-500" />
                  <button
                    onClick={() => {
                      const name = (document.getElementById('new-period-name') as HTMLInputElement)?.value;
                      const start = parseInt((document.getElementById('new-period-start') as HTMLInputElement)?.value);
                      const end = parseInt((document.getElementById('new-period-end') as HTMLInputElement)?.value);
                      if (name && start && end) handleCreatePeriod(name, start, end);
                    }}
                    className="bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition-colors col-span-3 py-2 cursor-pointer"
                  >
                    Buat Kabinet Baru
                  </button>
                </div>
              </div>
            </div>
            <button onClick={() => setShowPeriodModal(false)} className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer">Tutup</button>
          </div>
        </div>
      )}
    </div>
  );
}
