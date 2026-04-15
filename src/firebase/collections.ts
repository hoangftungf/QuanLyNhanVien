import { collection } from 'firebase/firestore';
import { db } from './config';

// Collection references
export const usersCollection = collection(db, 'users');
export const employeesCollection = collection(db, 'employees');
export const dailyCodesCollection = collection(db, 'dailyCodes');
export const attendancesCollection = collection(db, 'attendances');
export const salariesCollection = collection(db, 'salaries');

// Collection names
export const COLLECTIONS = {
  USERS: 'users',
  EMPLOYEES: 'employees',
  DAILY_CODES: 'dailyCodes',
  ATTENDANCES: 'attendances',
  SALARIES: 'salaries',
} as const;
