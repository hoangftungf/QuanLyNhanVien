import {
  getDocs,
  addDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { attendancesCollection } from '../firebase/collections';
import { Attendance, AttendanceStatus } from '../types';
import {
  getStartOfDay,
  getEndOfDay,
  getStartOfMonth,
  getEndOfMonth,
  toDate
} from '../utils/format';
import { LATE_THRESHOLD_HOUR, LATE_THRESHOLD_MINUTE } from '../utils/constants';
import { validateCode, getTodayActiveCode } from './dailyCodeService';
import { getEmployee } from './employeeService';

// Check in with code
export const checkIn = async (
  employeeId: string,
  code: string
): Promise<Attendance> => {
  // Validate code
  const isValid = await validateCode(code);
  if (!isValid) {
    throw new Error('Mã chấm công không hợp lệ hoặc đã hết hạn');
  }

  // Check if already checked in today
  const existingAttendance = await getTodayAttendance(employeeId);
  if (existingAttendance) {
    throw new Error('Bạn đã chấm công hôm nay');
  }

  // Determine status (present or late)
  const now = new Date();
  const status: AttendanceStatus =
    now.getHours() > LATE_THRESHOLD_HOUR ||
    (now.getHours() === LATE_THRESHOLD_HOUR && now.getMinutes() > LATE_THRESHOLD_MINUTE)
      ? 'late'
      : 'present';

  // Get active code
  const activeCode = await getTodayActiveCode();

  // Create attendance record
  const docRef = await addDoc(attendancesCollection, {
    employeeId,
    date: Timestamp.fromDate(getStartOfDay(now)),
    checkInTime: Timestamp.fromDate(now),
    status,
    codeUsed: activeCode?.code || code,
  });

  return {
    id: docRef.id,
    employeeId,
    date: getStartOfDay(now),
    checkInTime: now,
    status,
    codeUsed: activeCode?.code || code,
  };
};

// Get today's attendance for an employee (simplified - no composite index needed)
export const getTodayAttendance = async (employeeId: string): Promise<Attendance | null> => {
  const today = new Date();

  // Simple query - only filter by employeeId, then check date in code
  const q = query(
    attendancesCollection,
    where('employeeId', '==', employeeId)
  );

  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    return null;
  }

  // Filter by today's date in code
  for (const doc of querySnapshot.docs) {
    const data = doc.data();
    const attDate = toDate(data.date);
    if (attDate.toDateString() === today.toDateString()) {
      return {
        id: doc.id,
        employeeId: data.employeeId,
        date: attDate,
        checkInTime: toDate(data.checkInTime),
        status: data.status,
        codeUsed: data.codeUsed,
      };
    }
  }

  return null;
};

// Get attendance history for an employee (simplified)
export const getAttendanceHistory = async (
  employeeId: string,
  month: number,
  year: number
): Promise<Attendance[]> => {
  // Simple query - only filter by employeeId
  const q = query(
    attendancesCollection,
    where('employeeId', '==', employeeId)
  );

  const querySnapshot = await getDocs(q);

  // Filter by month/year in code and sort
  const results: Attendance[] = [];

  for (const doc of querySnapshot.docs) {
    const data = doc.data();
    const attDate = toDate(data.date);

    if (attDate.getMonth() + 1 === month && attDate.getFullYear() === year) {
      results.push({
        id: doc.id,
        employeeId: data.employeeId,
        date: attDate,
        checkInTime: toDate(data.checkInTime),
        status: data.status,
        codeUsed: data.codeUsed,
      });
    }
  }

  // Sort by date descending
  return results.sort((a, b) => b.date.getTime() - a.date.getTime());
};

// Get monthly work days count
export const getMonthlyWorkDays = async (
  employeeId: string,
  month: number,
  year: number
): Promise<number> => {
  const attendances = await getAttendanceHistory(employeeId, month, year);
  return attendances.length;
};

// Get all attendance for a specific date (simplified)
export const getAllAttendanceByDate = async (date: Date): Promise<Attendance[]> => {
  // Get all attendances
  const querySnapshot = await getDocs(attendancesCollection);

  const attendances: Attendance[] = [];

  for (const doc of querySnapshot.docs) {
    const data = doc.data();
    const attDate = toDate(data.date);

    // Filter by date in code
    if (attDate.toDateString() === date.toDateString()) {
      const employee = await getEmployee(data.employeeId);

      attendances.push({
        id: doc.id,
        employeeId: data.employeeId,
        employeeName: employee?.fullName,
        date: attDate,
        checkInTime: toDate(data.checkInTime),
        status: data.status,
        codeUsed: data.codeUsed,
      });
    }
  }

  return attendances;
};

// Get today's attendance count
export const getTodayAttendanceCount = async (): Promise<number> => {
  const today = new Date();
  const attendances = await getAllAttendanceByDate(today);
  return attendances.length;
};
