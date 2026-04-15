import { format, parseISO, isToday, startOfDay, endOfDay, startOfMonth, endOfMonth } from 'date-fns';
import { vi } from 'date-fns/locale';
import { CURRENCY_LOCALE } from './constants';

// Format currency
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat(CURRENCY_LOCALE, {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
};

// Format number with thousand separators
export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat(CURRENCY_LOCALE).format(num);
};

// Format date
export const formatDate = (date: Date | string): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd/MM/yyyy', { locale: vi });
};

// Format time
export const formatTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'HH:mm', { locale: vi });
};

// Format datetime
export const formatDateTime = (date: Date | string): string => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd/MM/yyyy HH:mm', { locale: vi });
};

// Format month year
export const formatMonthYear = (month: number, year: number): string => {
  return `Tháng ${month}/${year}`;
};

// Check if date is today
export const checkIsToday = (date: Date): boolean => {
  return isToday(date);
};

// Get start of day
export const getStartOfDay = (date: Date): Date => {
  return startOfDay(date);
};

// Get end of day
export const getEndOfDay = (date: Date): Date => {
  return endOfDay(date);
};

// Get start of month
export const getStartOfMonth = (date: Date): Date => {
  return startOfMonth(date);
};

// Get end of month
export const getEndOfMonth = (date: Date): Date => {
  return endOfMonth(date);
};

// Generate random code
export const generateCode = (length: number = 6): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Truncate text
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

// Get current month and year
export const getCurrentMonthYear = (): { month: number; year: number } => {
  const now = new Date();
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
};

// Convert Firestore timestamp to Date
export const toDate = (timestamp: any): Date => {
  if (!timestamp) return new Date();
  if (timestamp.toDate) return timestamp.toDate();
  if (timestamp instanceof Date) return timestamp;
  return new Date(timestamp);
};
