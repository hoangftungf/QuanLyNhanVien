import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon } from 'react-native-paper';

import { EmployeeTabParamList } from './types';
import {
  EmployeeDashboardScreen,
  CheckInScreen,
  HistoryScreen,
  EmployeeSalaryScreen,
} from '../screens/employee';

const Tab = createBottomTabNavigator<EmployeeTabParamList>();

export const EmployeeNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#D32F2F',
        tabBarInactiveTintColor: '#666',
        tabBarStyle: {
          paddingBottom: 8,
          paddingTop: 8,
          height: 64,
        },
        tabBarLabelStyle: {
          fontSize: 12,
        },
        headerStyle: {
          backgroundColor: '#D32F2F',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={EmployeeDashboardScreen}
        options={{
          title: 'Trang chủ',
          tabBarIcon: ({ color, size }) => (
            <Icon source="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="CheckIn"
        component={CheckInScreen}
        options={{
          title: 'Check-in',
          tabBarIcon: ({ color, size }) => (
            <Icon source="check-circle" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          title: 'Lịch sử',
          tabBarIcon: ({ color, size }) => (
            <Icon source="calendar" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="MySalary"
        component={EmployeeSalaryScreen}
        options={{
          title: 'Lương',
          tabBarIcon: ({ color, size }) => (
            <Icon source="cash" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};
