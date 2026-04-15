import { NavigatorScreenParams } from '@react-navigation/native';

// Root Stack
export type RootStackParamList = {
  Auth: undefined;
  AdminMain: NavigatorScreenParams<AdminTabParamList>;
  EmployeeMain: NavigatorScreenParams<EmployeeTabParamList>;
};

// Admin Tab Navigator
export type AdminTabParamList = {
  Dashboard: undefined;
  AttendanceCode: undefined;
  Salary: undefined;
  Statistics: undefined;
};

// Admin Stack (for nested screens)
export type AdminStackParamList = {
  EmployeeList: undefined;
  EmployeeForm: { employeeId?: string };
  EmployeeDetail: { employeeId: string };
  CreateAccount: { employeeId: string };
};

// Employee Tab Navigator
export type EmployeeTabParamList = {
  Dashboard: undefined;
  CheckIn: undefined;
  History: undefined;
  MySalary: undefined;
};

// Auth Stack
export type AuthStackParamList = {
  Login: undefined;
  ForgotPassword: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
