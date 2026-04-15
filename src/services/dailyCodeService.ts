import {
  doc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { dailyCodesCollection, COLLECTIONS } from '../firebase/collections';
import { DailyCode } from '../types';
import { generateCode, getStartOfDay, getEndOfDay, toDate } from '../utils/format';

// Generate new daily code
export const createDailyCode = async (createdBy: string): Promise<DailyCode> => {
  const today = new Date();
  const startOfToday = getStartOfDay(today);
  const endOfToday = getEndOfDay(today);

  // Deactivate any existing codes for today
  const existingCodes = await getTodayCodes();
  for (const code of existingCodes) {
    if (code.isActive) {
      await deactivateCode(code.id);
    }
  }

  // Generate new code
  const newCode = generateCode(6);

  const docRef = await addDoc(dailyCodesCollection, {
    code: newCode,
    date: Timestamp.fromDate(startOfToday),
    createdBy,
    isActive: true,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    code: newCode,
    date: startOfToday,
    createdBy,
    isActive: true,
  };
};

// Get today's active code (simplified - no composite index needed)
export const getTodayActiveCode = async (): Promise<DailyCode | null> => {
  const today = new Date();
  const startOfToday = getStartOfDay(today);

  // Simple query - only filter by isActive, then check date in code
  const q = query(
    dailyCodesCollection,
    where('isActive', '==', true),
    limit(10)
  );

  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    return null;
  }

  // Filter by today's date in code
  for (const doc of querySnapshot.docs) {
    const data = doc.data();
    const codeDate = toDate(data.date);
    if (codeDate.toDateString() === today.toDateString()) {
      return {
        id: doc.id,
        code: data.code,
        date: codeDate,
        createdBy: data.createdBy,
        isActive: data.isActive,
      };
    }
  }

  return null;
};

// Get all codes for today (simplified)
export const getTodayCodes = async (): Promise<DailyCode[]> => {
  const today = new Date();

  // Get all codes
  const querySnapshot = await getDocs(dailyCodesCollection);

  // Filter by today in code
  return querySnapshot.docs
    .map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        code: data.code,
        date: toDate(data.date),
        createdBy: data.createdBy,
        isActive: data.isActive,
      };
    })
    .filter((code) => code.date.toDateString() === today.toDateString());
};

// Validate code
export const validateCode = async (inputCode: string): Promise<boolean> => {
  const todayCode = await getTodayActiveCode();
  if (!todayCode) {
    return false;
  }
  return todayCode.code.toUpperCase() === inputCode.toUpperCase();
};

// Deactivate code
export const deactivateCode = async (codeId: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.DAILY_CODES, codeId);
  await updateDoc(docRef, {
    isActive: false,
    deactivatedAt: serverTimestamp(),
  });
};

// Get code history (simplified)
export const getCodeHistory = async (limitCount: number = 30): Promise<DailyCode[]> => {
  // Get all codes
  const querySnapshot = await getDocs(dailyCodesCollection);

  // Map and sort in code
  const codes = querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      code: data.code,
      date: toDate(data.date),
      createdBy: data.createdBy,
      isActive: data.isActive,
    };
  });

  // Sort by date descending and limit
  return codes
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, limitCount);
};
