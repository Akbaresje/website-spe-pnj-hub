// Firestore Service Layer for SPE PNJ Hub
// Handles all CRUD operations for syncing data with Firebase Firestore

import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from './config';
import {
  Member,
  KPI,
  MonthlyEvaluation,
  Period,
  JourneyEvent,
  AssessmentSettings,
} from '../data/mockData';

// Collection names in Firestore
const COLLECTIONS = {
  MEMBERS: 'members',
  KPIS: 'kpis',
  EVALUATIONS: 'evaluations',
  PERIODS: 'periods',
  JOURNEY_EVENTS: 'journey_events',
  SETTINGS: 'settings', // single doc with id 'global'
};

// =====================
// MEMBERS
// =====================
export const saveMemberToFirestore = async (member: Member): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.MEMBERS, member.id), member);
};

export const deleteMemberFromFirestore = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.MEMBERS, id));
};

export const subscribeMembers = (callback: (members: Member[]) => void): Unsubscribe => {
  return onSnapshot(collection(db, COLLECTIONS.MEMBERS), (snapshot) => {
    const members: Member[] = [];
    snapshot.forEach((docSnap) => {
      members.push(docSnap.data() as Member);
    });
    callback(members);
  });
};

// =====================
// KPIS
// =====================
export const saveKpiToFirestore = async (kpi: KPI): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.KPIS, kpi.id), kpi);
};

export const deleteKpiFromFirestore = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.KPIS, id));
};

export const subscribeKpis = (callback: (kpis: KPI[]) => void): Unsubscribe => {
  return onSnapshot(collection(db, COLLECTIONS.KPIS), (snapshot) => {
    const kpis: KPI[] = [];
    snapshot.forEach((docSnap) => {
      kpis.push(docSnap.data() as KPI);
    });
    callback(kpis);
  });
};

// =====================
// EVALUATIONS
// =====================
export const saveEvaluationToFirestore = async (evaluation: MonthlyEvaluation): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.EVALUATIONS, evaluation.id), evaluation);
};

export const deleteEvaluationFromFirestore = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.EVALUATIONS, id));
};

export const subscribeEvaluations = (callback: (evaluations: MonthlyEvaluation[]) => void): Unsubscribe => {
  return onSnapshot(collection(db, COLLECTIONS.EVALUATIONS), (snapshot) => {
    const evaluations: MonthlyEvaluation[] = [];
    snapshot.forEach((docSnap) => {
      evaluations.push(docSnap.data() as MonthlyEvaluation);
    });
    callback(evaluations);
  });
};

// =====================
// PERIODS
// =====================
export const savePeriodToFirestore = async (period: Period): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.PERIODS, period.id), period);
};

export const deletePeriodFromFirestore = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.PERIODS, id));
};

export const subscribePeriods = (callback: (periods: Period[]) => void): Unsubscribe => {
  return onSnapshot(collection(db, COLLECTIONS.PERIODS), (snapshot) => {
    const periods: Period[] = [];
    snapshot.forEach((docSnap) => {
      periods.push(docSnap.data() as Period);
    });
    callback(periods);
  });
};

// =====================
// JOURNEY EVENTS
// =====================
export const saveJourneyEventToFirestore = async (event: JourneyEvent): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.JOURNEY_EVENTS, event.id), event);
};

export const deleteJourneyEventFromFirestore = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, COLLECTIONS.JOURNEY_EVENTS, id));
};

export const subscribeJourneyEvents = (callback: (events: JourneyEvent[]) => void): Unsubscribe => {
  return onSnapshot(collection(db, COLLECTIONS.JOURNEY_EVENTS), (snapshot) => {
    const events: JourneyEvent[] = [];
    snapshot.forEach((docSnap) => {
      events.push(docSnap.data() as JourneyEvent);
    });
    callback(events);
  });
};

// =====================
// SETTINGS (single document)
// =====================
export const saveSettingsToFirestore = async (settings: AssessmentSettings): Promise<void> => {
  await setDoc(doc(db, COLLECTIONS.SETTINGS, 'global'), settings);
};

export const subscribeSettings = (callback: (settings: AssessmentSettings | null) => void): Unsubscribe => {
  return onSnapshot(doc(db, COLLECTIONS.SETTINGS, 'global'), (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data() as AssessmentSettings);
    } else {
      callback(null);
    }
  });
};

// =====================
// SEED INITIAL DATA (only run once if database is empty)
// =====================
export const seedInitialData = async (
  members: Member[],
  kpis: KPI[],
  periods: Period[],
  evaluations: MonthlyEvaluation[],
  events: JourneyEvent[],
  settings: AssessmentSettings,
): Promise<void> => {
  console.log('🌱 Seeding initial data to Firestore...');
  const promises: Promise<void>[] = [];
  members.forEach((m) => promises.push(saveMemberToFirestore(m)));
  kpis.forEach((k) => promises.push(saveKpiToFirestore(k)));
  periods.forEach((p) => promises.push(savePeriodToFirestore(p)));
  evaluations.forEach((e) => promises.push(saveEvaluationToFirestore(e)));
  events.forEach((ev) => promises.push(saveJourneyEventToFirestore(ev)));
  promises.push(saveSettingsToFirestore(settings));
  await Promise.all(promises);
  console.log('✅ Initial data seeded successfully!');
};
