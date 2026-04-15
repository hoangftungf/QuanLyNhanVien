import {
  doc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { salariesCollection, COLLECTIONS } from '../firebase/collections';
import { Salary } from '../types';
import { toDate } from '../utils/format';
import { getMonthlyWorkDays } from './attendanceService';
import { getEmployee, getAllEmployees } from './employeeService';

// Calculate salary for one employee
export const calculateSalary = async (
  employeeId: string,
  month: number,
  year: number,
  calculatedBy: string
): Promise<Salary> => {
  // Get employee data
  const employee = await getEmployee(employeeId);
  if (!employee) {
    throw new Error('Không tìm thấy nhân viên');
  }

  // Get work days
  const workDays = await getMonthlyWorkDays(employeeId, month, year);

  // Calculate total salary
  const totalSalary = workDays * employee.dailyWage;

  // Check if salary record exists
  const existingSalary = await getSalary(employeeId, month, year);

  if (existingSalary) {
    // Update existing record
    const docRef = doc(db, COLLECTIONS.SALARIES, existingSalary.id);
    await updateDoc(docRef, {
      workDays,
      dailyWage: employee.dailyWage,
      totalSalary,
      calculatedAt: serverTimestamp(),
      calculatedBy,
    });

    return {
      ...existingSalary,
      workDays,
      dailyWage: employee.dailyWage,
      totalSalary,
      calculatedAt: new Date(),
      calculatedBy,
    };
  }

  // Create new record
  const docRef = await addDoc(salariesCollection, {
    employeeId,
    month,
    year,
    workDays,
    dailyWage: employee.dailyWage,
    totalSalary,
    calculatedAt: serverTimestamp(),
    calculatedBy,
  });

  return {
    id: docRef.id,
    employeeId,
    employeeName: employee.fullName,
    month,
    year,
    workDays,
    dailyWage: employee.dailyWage,
    totalSalary,
    calculatedAt: new Date(),
    calculatedBy,
  };
};

// Calculate salary for all employees
export const calculateAllSalaries = async (
  month: number,
  year: number,
  calculatedBy: string
): Promise<Salary[]> => {
  const employees = await getAllEmployees();
  const salaries: Salary[] = [];

  for (const employee of employees) {
    const salary = await calculateSalary(employee.id, month, year, calculatedBy);
    salaries.push({
      ...salary,
      employeeName: employee.fullName,
    });
  }

  return salaries;
};

// Get salary for specific employee, month, year (simplified - no index needed)
export const getSalary = async (
  employeeId: string,
  month: number,
  year: number
): Promise<Salary | null> => {
  // Simple query - only filter by employeeId
  const q = query(
    salariesCollection,
    where('employeeId', '==', employeeId)
  );

  const querySnapshot = await getDocs(q);

  if (querySnapshot.empty) {
    return null;
  }

  // Filter by month/year in code
  for (const docSnap of querySnapshot.docs) {
    const data = docSnap.data();
    if (data.month === month && data.year === year) {
      const employee = await getEmployee(data.employeeId);
      return {
        id: docSnap.id,
        employeeId: data.employeeId,
        employeeName: employee?.fullName,
        month: data.month,
        year: data.year,
        workDays: data.workDays,
        dailyWage: data.dailyWage,
        totalSalary: data.totalSalary,
        calculatedAt: toDate(data.calculatedAt),
        calculatedBy: data.calculatedBy,
      };
    }
  }

  return null;
};

// Get salary history for an employee (simplified - no index needed)
export const getSalaryHistory = async (employeeId: string): Promise<Salary[]> => {
  // Simple query - only filter by employeeId
  const q = query(
    salariesCollection,
    where('employeeId', '==', employeeId)
  );

  const querySnapshot = await getDocs(q);

  // Map and sort in code
  const salaries = querySnapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      employeeId: data.employeeId,
      month: data.month,
      year: data.year,
      workDays: data.workDays,
      dailyWage: data.dailyWage,
      totalSalary: data.totalSalary,
      calculatedAt: toDate(data.calculatedAt),
      calculatedBy: data.calculatedBy,
    };
  });

  // Sort by year desc, then month desc
  return salaries.sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.month - a.month;
  });
};

// Get all salaries for a month (simplified - no index needed)
export const getAllSalariesByMonth = async (
  month: number,
  year: number
): Promise<Salary[]> => {
  // Get all salaries
  const querySnapshot = await getDocs(salariesCollection);

  const salaries: Salary[] = [];

  for (const docSnap of querySnapshot.docs) {
    const data = docSnap.data();

    // Filter by month/year in code
    if (data.month === month && data.year === year) {
      const employee = await getEmployee(data.employeeId);

      salaries.push({
        id: docSnap.id,
        employeeId: data.employeeId,
        employeeName: employee?.fullName,
        month: data.month,
        year: data.year,
        workDays: data.workDays,
        dailyWage: data.dailyWage,
        totalSalary: data.totalSalary,
        calculatedAt: toDate(data.calculatedAt),
        calculatedBy: data.calculatedBy,
      });
    }
  }

  // Sort by totalSalary desc
  return salaries.sort((a, b) => b.totalSalary - a.totalSalary);
};

// Get total salary for a month
export const getTotalMonthlySalary = async (
  month: number,
  year: number
): Promise<number> => {
  const salaries = await getAllSalariesByMonth(month, year);
  return salaries.reduce((sum, s) => sum + s.totalSalary, 0);
};
