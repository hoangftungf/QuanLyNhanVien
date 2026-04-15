import {
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { employeesCollection, COLLECTIONS } from '../firebase/collections';
import { Employee, EmployeeFormData } from '../types';
import { toDate } from '../utils/format';

// Create new employee
export const createEmployee = async (data: EmployeeFormData): Promise<Employee> => {
  const docRef = await addDoc(employeesCollection, {
    ...data,
    isActive: true,
    createdAt: serverTimestamp(),
  });

  return {
    id: docRef.id,
    ...data,
    isActive: true,
    createdAt: new Date(),
  };
};

// Update employee
export const updateEmployee = async (id: string, data: Partial<EmployeeFormData>): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.EMPLOYEES, id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

// Soft delete employee (deactivate)
export const deleteEmployee = async (id: string): Promise<void> => {
  const docRef = doc(db, COLLECTIONS.EMPLOYEES, id);
  await updateDoc(docRef, {
    isActive: false,
    deletedAt: serverTimestamp(),
  });
};

// Get single employee
export const getEmployee = async (id: string): Promise<Employee | null> => {
  const docRef = doc(db, COLLECTIONS.EMPLOYEES, id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) {
    return null;
  }

  const data = docSnap.data();
  return {
    id: docSnap.id,
    fullName: data.fullName,
    phone: data.phone,
    address: data.address,
    dailyWage: data.dailyWage,
    isActive: data.isActive,
    createdAt: toDate(data.createdAt),
  };
};

// Get all active employees (simplified - no index needed)
export const getAllEmployees = async (): Promise<Employee[]> => {
  const q = query(
    employeesCollection,
    where('isActive', '==', true)
  );

  const querySnapshot = await getDocs(q);
  const employees = querySnapshot.docs.map((doc) => {
    const data = doc.data();
    return {
      id: doc.id,
      fullName: data.fullName,
      phone: data.phone,
      address: data.address,
      dailyWage: data.dailyWage,
      isActive: data.isActive,
      createdAt: toDate(data.createdAt),
    };
  });

  // Sort by fullName in code
  return employees.sort((a, b) => a.fullName.localeCompare(b.fullName));
};

// Search employees by name
export const searchEmployees = async (searchTerm: string): Promise<Employee[]> => {
  const employees = await getAllEmployees();
  const term = searchTerm.toLowerCase();
  return employees.filter(
    (emp) =>
      emp.fullName.toLowerCase().includes(term) ||
      emp.phone.includes(term)
  );
};

// Get employee count
export const getEmployeeCount = async (): Promise<number> => {
  const q = query(employeesCollection, where('isActive', '==', true));
  const querySnapshot = await getDocs(q);
  return querySnapshot.size;
};
