// ============================================================
// SPE PNJ - Membership & Evaluation System
// Supports: Multi-period archival, monthly evaluations,
//           role hierarchy (Pres > VP > Director > Manager > Officer > Member)
//           Journey Plan Calendar & Membership Growth Month-over-Month
// ============================================================

export type MemberRole = 'President' | 'Vice President' | 'Director' | 'Manager' | 'Officer' | 'General Member';
export type MemberStatus = 'Active' | 'Inactive';

export interface Member {
  id: string;
  name: string;
  nim: string;
  email: string;
  phone: string;
  divisionId: string; // empty for General Members
  role: MemberRole;
  status: MemberStatus;
  speId: string;
  joinDate: string; // YYYY-MM-DD
  periodId: string; // which period they belong to
}

export interface Period {
  id: string;
  name: string;       // e.g. "Kabinet Phoenix 2025/2026"
  yearStart: number;
  yearEnd: number;
  isActive: boolean;
  description: string;
}

export interface Division {
  id: string;
  name: string;
  code: string;
  description: string;
  color: string;
}

export interface KPI {
  id: string;
  name: string;
  weight: number;
  description: string;
}

export interface MonthlyEvaluation {
  id: string;
  memberId: string;
  divisionId: string;
  periodId: string;
  month: number;      // 1-12
  year: number;
  scores: Record<string, number>;
  notes: string;
  lastUpdated: string;
  updatedBy: string;
}

export interface JourneyEvent {
  id: string;
  divisionId: string;
  periodId: string;
  title: string;
  month: number; // 1-12
  year: number;
  date: string; // YYYY-MM-DD
  description: string;
  targetAudience: string;
}

export interface AssessmentSettings {
  minimumScore: number; // 0-100, jika nilai officer/manager di bawah ini maka jadi Inactive
  evaluationMode: 'latest' | 'average'; // gunakan nilai bulan terakhir atau rata-rata semua bulan
}

export const INITIAL_SETTINGS: AssessmentSettings = {
  minimumScore: 75,
  evaluationMode: 'latest',
};

// ============================================================
// INITIAL DATA
// ============================================================

export const INITIAL_PERIODS: Period[] = [
  {
    id: 'period-2024-2025',
    name: 'Kabinet Legacy 2024/2025',
    yearStart: 2024,
    yearEnd: 2025,
    isActive: false,
    description: 'Periode kepengurusan sebelumnya',
  },
  {
    id: 'period-2025-2026',
    name: 'Kabinet Phoenix 2025/2026',
    yearStart: 2025,
    yearEnd: 2026,
    isActive: true,
    description: 'Periode kepengurusan aktif saat ini',
  },
];

export const INITIAL_DIVISIONS: Division[] = [
  { id: 'div-membership', name: 'Membership Chair', code: 'MC', description: 'Mengelola database anggota, rekapitulasi keanggotaan SPE, dan sistem evaluasi kinerja pengurus.', color: 'from-red-700 to-rose-800' },
  { id: 'div-treasurer', name: 'Treasurer', code: 'TRE', description: 'Mengelola keuangan organisasi, pembukuan kas, laporan keuangan, dan transparansi anggaran.', color: 'from-red-700 to-rose-800' },
  { id: 'div-secretary', name: 'Secretary', code: 'SEC', description: 'Mengelola administrasi, notulensi rapat, arsip dokumen, dan korespondensi resmi organisasi.', color: 'from-red-700 to-rose-800' },
  { id: 'div-student-dev', name: 'Student Development', code: 'SD', description: 'Mengembangkan program akademik, kompetisi mahasiswa, workshop teknis, dan pelatihan soft skill.', color: 'from-red-700 to-rose-800' },
  { id: 'div-media', name: 'Media', code: 'MED', description: 'Mengelola konten media sosial, desain grafis, dokumentasi kegiatan, dan publikasi digital.', color: 'from-red-700 to-rose-800' },
  { id: 'div-external', name: 'External Affairs', code: 'EA', description: 'Menjalin relasi dengan pihak eksternal, sponsor, alumni, dan organisasi mahasiswa lainnya.', color: 'from-red-700 to-rose-800' },
  { id: 'div-hrm', name: 'Human Resource Management', code: 'HRM', description: 'Mengelola rekrutmen, bonding internal, pengembangan SDM, dan kesejahteraan pengurus.', color: 'from-red-700 to-rose-800' },
];

export const INITIAL_KPIS: KPI[] = [
  { id: 'kpi-attendance', name: 'Presensi & Kehadiran', weight: 20, description: 'Kehadiran di rapat mingguan, rapat divisi, dan program kerja utama.' },
  { id: 'kpi-workrate', name: 'Eksekusi Proker', weight: 30, description: 'Tanggung jawab dan kualitas penyelesaian tugas / program kerja divisi.' },
  { id: 'kpi-teamwork', name: 'Kerjasama Tim (Teamwork)', weight: 20, description: 'Kemampuan berkolaborasi, toleransi, dan komunikasi dalam tim.' },
  { id: 'kpi-initiative', name: 'Inisiatif & Problem Solving', weight: 15, description: 'Keaktifan menyumbangkan ide kreatif dan solusi saat ada hambatan.' },
  { id: 'kpi-attitude', name: 'Sikap & Etika (Attitude)', weight: 15, description: 'Sopan santun, loyalitas terhadap organisasi, dan kepatuhan timeline.' },
];

export const INITIAL_MEMBERS: Member[] = [
  // Executive Board
  { id: 'm-pres', name: 'Raden Bimo', nim: '2103321001', email: 'raden.bimo@pnj.ac.id', phone: '081111111111', divisionId: '', role: 'President', status: 'Active', speId: 'SPE-2024-0001', joinDate: '2025-09-01', periodId: 'period-2025-2026' },
  { id: 'm-vpres', name: 'Sari Dewi', nim: '2103321002', email: 'sari.dewi@pnj.ac.id', phone: '081222222222', divisionId: '', role: 'Vice President', status: 'Active', speId: 'SPE-2024-0002', joinDate: '2025-09-01', periodId: 'period-2025-2026' },

  // Membership Chair
  { id: 'm-1', name: 'Ahmad Fauzi', nim: '2203321012', email: 'ahmad.fauzi@pnj.ac.id', phone: '081234567801', divisionId: 'div-membership', role: 'Director', status: 'Active', speId: 'SPE-2024-1002', joinDate: '2025-09-12', periodId: 'period-2025-2026' },
  { id: 'm-2', name: 'Siti Nurhaliza', nim: '2203321045', email: 'siti.nurhaliza@pnj.ac.id', phone: '085712345601', divisionId: 'div-membership', role: 'Manager', status: 'Active', speId: 'SPE-2024-1055', joinDate: '2025-09-12', periodId: 'period-2025-2026' },
  { id: 'm-3', name: 'Rizky Billar', nim: '2303321022', email: 'rizky.billar@pnj.ac.id', phone: '089876543201', divisionId: 'div-membership', role: 'Officer', status: 'Active', speId: 'SPE-2025-4501', joinDate: '2025-10-15', periodId: 'period-2025-2026' },

  // Treasurer
  { id: 'm-4', name: 'Dewi Persik', nim: '2203321056', email: 'dewi.persik@pnj.ac.id', phone: '081234567802', divisionId: 'div-treasurer', role: 'Director', status: 'Active', speId: 'SPE-2024-1104', joinDate: '2025-09-12', periodId: 'period-2025-2026' },
  { id: 'm-5', name: 'Reza Rahadian', nim: '2303321041', email: 'reza.rahadian@pnj.ac.id', phone: '085712345602', divisionId: 'div-treasurer', role: 'Manager', status: 'Active', speId: 'SPE-2025-4509', joinDate: '2025-10-15', periodId: 'period-2025-2026' },
  { id: 'm-6', name: 'Prilly Latuconsina', nim: '2303321088', email: 'prilly.latuconsina@pnj.ac.id', phone: '089876543202', divisionId: 'div-treasurer', role: 'Officer', status: 'Active', speId: 'SPE-2025-4512', joinDate: '2025-10-15', periodId: 'period-2025-2026' },

  // Secretary
  { id: 'm-7', name: 'Raffi Ahmad', nim: '2203321099', email: 'raffi.ahmad@pnj.ac.id', phone: '081234567803', divisionId: 'div-secretary', role: 'Director', status: 'Active', speId: 'SPE-2024-1022', joinDate: '2025-09-12', periodId: 'period-2025-2026' },
  { id: 'm-8', name: 'Nagita Slavina', nim: '2303321011', email: 'nagita.slavina@pnj.ac.id', phone: '085712345603', divisionId: 'div-secretary', role: 'Officer', status: 'Active', speId: 'SPE-2025-4522', joinDate: '2025-11-15', periodId: 'period-2025-2026' },

  // Student Development
  { id: 'm-9', name: 'Andi Wijaya', nim: '2203321019', email: 'andi.wijaya@pnj.ac.id', phone: '081234567804', divisionId: 'div-student-dev', role: 'Director', status: 'Active', speId: 'SPE-2024-1188', joinDate: '2025-09-12', periodId: 'period-2025-2026' },
  { id: 'm-10', name: 'Budi Santoso', nim: '2303321029', email: 'budi.santoso@pnj.ac.id', phone: '085712345604', divisionId: 'div-student-dev', role: 'Manager', status: 'Active', speId: 'SPE-2025-4545', joinDate: '2025-11-15', periodId: 'period-2025-2026' },
  { id: 'm-11', name: 'Citra Kirana', nim: '2303321077', email: 'citra.kirana@pnj.ac.id', phone: '089876543204', divisionId: 'div-student-dev', role: 'Officer', status: 'Active', speId: 'SPE-2025-4550', joinDate: '2025-11-15', periodId: 'period-2025-2026' },

  // Media
  { id: 'm-12', name: 'Dinda Hauw', nim: '2203321034', email: 'dinda.hauw@pnj.ac.id', phone: '081234567805', divisionId: 'div-media', role: 'Director', status: 'Active', speId: 'SPE-2024-1076', joinDate: '2025-09-12', periodId: 'period-2025-2026' },
  { id: 'm-13', name: 'Arya Saloka', nim: '2303321092', email: 'arya.saloka@pnj.ac.id', phone: '085712345605', divisionId: 'div-media', role: 'Manager', status: 'Active', speId: 'SPE-2025-4591', joinDate: '2025-12-15', periodId: 'period-2025-2026' },
  { id: 'm-14', name: 'Fedi Nuril', nim: '2303321111', email: 'fedi.nuril@pnj.ac.id', phone: '089876543205', divisionId: 'div-media', role: 'Officer', status: 'Active', speId: 'SPE-2025-4601', joinDate: '2025-12-15', periodId: 'period-2025-2026' },

  // External Affairs
  { id: 'm-15', name: 'Gita Gutawa', nim: '2203321001', email: 'gita.gutawa@pnj.ac.id', phone: '081234567806', divisionId: 'div-external', role: 'Director', status: 'Active', speId: 'SPE-2024-1001', joinDate: '2025-09-12', periodId: 'period-2025-2026' },
  { id: 'm-16', name: 'Hamish Daud', nim: '2303321155', email: 'hamish.daud@pnj.ac.id', phone: '089876543206', divisionId: 'div-external', role: 'Officer', status: 'Active', speId: 'Not Registered', joinDate: '2025-12-15', periodId: 'period-2025-2026' },

  // HRM
  { id: 'm-17', name: 'Irfan Hakim', nim: '2203321008', email: 'irfan.hakim@pnj.ac.id', phone: '081234567807', divisionId: 'div-hrm', role: 'Director', status: 'Active', speId: 'SPE-2024-1008', joinDate: '2025-09-12', periodId: 'period-2025-2026' },
  { id: 'm-18', name: 'Jessica Mila', nim: '2303321033', email: 'jessica.mila@pnj.ac.id', phone: '085712345607', divisionId: 'div-hrm', role: 'Manager', status: 'Active', speId: 'SPE-2025-4533', joinDate: '2025-12-15', periodId: 'period-2025-2026' },
  { id: 'm-19', name: 'Kevin Sanjaya', nim: '2303321044', email: 'kevin.sanjaya@pnj.ac.id', phone: '089876543207', divisionId: 'div-hrm', role: 'Officer', status: 'Active', speId: 'SPE-2025-4544', joinDate: '2026-01-15', periodId: 'period-2025-2026' },

  // General Members (No Division)
  { id: 'm-20', name: 'Luna Maya', nim: '2303321123', email: 'luna.maya@pnj.ac.id', phone: '081398765401', divisionId: '', role: 'General Member', status: 'Active', speId: 'SPE-2025-4680', joinDate: '2026-01-01', periodId: 'period-2025-2026' },
  { id: 'm-21', name: 'Maxime Bouttier', nim: '2303321150', email: 'maxime.bouttier@pnj.ac.id', phone: '081398765402', divisionId: '', role: 'General Member', status: 'Active', speId: 'Not Registered', joinDate: '2026-02-02', periodId: 'period-2025-2026' },
  { id: 'm-22', name: 'Raisa Andriana', nim: '2303321160', email: 'raisa.andriana@pnj.ac.id', phone: '081398765403', divisionId: '', role: 'General Member', status: 'Active', speId: 'SPE-2025-4681', joinDate: '2026-02-05', periodId: 'period-2025-2026' },
];

export const INITIAL_EVALUATIONS: MonthlyEvaluation[] = [
  {
    id: 'e-1', memberId: 'm-2', divisionId: 'div-membership', periodId: 'period-2025-2026',
    month: 1, year: 2026,
    scores: { 'kpi-attendance': 90, 'kpi-workrate': 85, 'kpi-teamwork': 88, 'kpi-initiative': 80, 'kpi-attitude': 95 },
    notes: 'Kinerja sangat baik, sangat membantu Direktur dalam mengkoordinir rekap anggota.',
    lastUpdated: '2026-02-05', updatedBy: 'Ahmad Fauzi (MC Director)',
  },
  {
    id: 'e-2', memberId: 'm-3', divisionId: 'div-membership', periodId: 'period-2025-2026',
    month: 1, year: 2026,
    scores: { 'kpi-attendance': 95, 'kpi-workrate': 90, 'kpi-teamwork': 92, 'kpi-initiative': 85, 'kpi-attitude': 90 },
    notes: 'Sangat aktif di program kerja rekrutmen. Berinisiatif tinggi mencari calon anggota.',
    lastUpdated: '2026-02-08', updatedBy: 'Ahmad Fauzi (MC Director)',
  },
  {
    id: 'e-3', memberId: 'm-5', divisionId: 'div-treasurer', periodId: 'period-2025-2026',
    month: 1, year: 2026,
    scores: { 'kpi-attendance': 85, 'kpi-workrate': 80, 'kpi-teamwork': 85, 'kpi-initiative': 75, 'kpi-attitude': 90 },
    notes: 'Membantu dengan baik saat program kerja audit keuangan. Ramah dan asyik diajak berdiskusi.',
    lastUpdated: '2026-02-10', updatedBy: 'Dewi Persik (TRE Director)',
  },
];

export const INITIAL_EVENTS: JourneyEvent[] = [
  {
    id: 'ev-1', divisionId: 'div-student-dev', periodId: 'period-2025-2026',
    title: 'Petroleum Engineering Technical Workshop',
    month: 1, year: 2026, date: '2026-01-20',
    description: 'Pelatihan software perminyakan dasar bagi seluruh mahasiswa teknik PNJ.',
    targetAudience: 'Mahasiswa Teknik PNJ',
  },
  {
    id: 'ev-2', divisionId: 'div-membership', periodId: 'period-2025-2026',
    title: 'Welcoming Party & SPE Onboarding',
    month: 2, year: 2026, date: '2026-02-12',
    description: 'Penyambutan anggota baru dan pengenalan program kerja SPE PNJ.',
    targetAudience: 'Seluruh Anggota SPE PNJ',
  },
  {
    id: 'ev-3', divisionId: 'div-external', periodId: 'period-2025-2026',
    title: 'SPE Java Section Company Visit',
    month: 3, year: 2026, date: '2026-03-18',
    description: 'Kunjungan industri ke lapangan hulu migas bersama pengurus SPE Java Section.',
    targetAudience: 'Fungsionaris & Pengurus',
  },
];
