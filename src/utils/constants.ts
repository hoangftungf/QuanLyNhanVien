// App constants
export const APP_NAME = 'Employee Attendance';

// Time constants
export const LATE_THRESHOLD_HOUR = 9; // 9:00 AM
export const LATE_THRESHOLD_MINUTE = 0;

// Code constants
export const CODE_LENGTH = 6;

// Pagination
export const PAGE_SIZE = 20;

// Currency
export const CURRENCY = 'VND';
export const CURRENCY_LOCALE = 'vi-VN';

// Date formats
export const DATE_FORMAT = 'dd/MM/yyyy';
export const TIME_FORMAT = 'HH:mm';
export const DATETIME_FORMAT = 'dd/MM/yyyy HH:mm';
export const MONTH_YEAR_FORMAT = 'MM/yyyy';

// Colors for status
export const STATUS_COLORS = {
  present: '#4CAF50',
  late: '#FF9800',
  absent: '#F44336',
} as const;

// Validation
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^[0-9]{10,11}$/,
  MIN_PASSWORD_LENGTH: 6,
  MIN_WAGE: 0,
  MAX_WAGE: 100000000,
} as const;
