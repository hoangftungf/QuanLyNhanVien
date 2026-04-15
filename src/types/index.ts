// User Roles
export type UserRole = 'admin' | 'employee';

// Attendance Status
export type AttendanceStatus = 'present' | 'late' | 'absent';

// User Interface
export interface User {
  id: string;
  email: string;
  role: UserRole;
  employeeId?: string;
  createdAt: Date;
}

// Employee Interface
export interface Employee {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  dailyWage: number;
  createdAt: Date;
  isActive: boolean;
}

// Daily Code Interface
export interface DailyCode {
  id: string;
  code: string;
  date: Date;
  createdBy: string;
  isActive: boolean;
}

// Attendance Interface
export interface Attendance {
  id: string;
  employeeId: string;
  employeeName?: string;
  date: Date;
  checkInTime: Date;
  status: AttendanceStatus;
  codeUsed: string;
}

// Salary Interface
export interface Salary {
  id: string;
  employeeId: string;
  employeeName?: string;
  month: number;
  year: number;
  workDays: number;
  dailyWage: number;
  totalSalary: number;
  calculatedAt: Date;
  calculatedBy: string;
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface EmployeeFormData {
  fullName: string;
  phone: string;
  address: string;
  dailyWage: number;
}

export interface CreateAccountFormData {
  email: string;
  password: string;
  role: UserRole;
  employeeId?: string;
}

// Statistics Types
export interface CompanyStats {
  totalEmployees: number;
  todayAttendance: number;
  monthlyWorkDays: number;
  totalMonthlySalary: number;
}

export interface EmployeeStats {
  monthlyWorkDays: number;
  estimatedSalary: number;
  attendanceRate: number;
}
