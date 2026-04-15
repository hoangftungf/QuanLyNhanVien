import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Icon } from 'react-native-paper';

import { AdminTabParamList } from './types';
import {
  AdminDashboardScreen,
  AttendanceCodeScreen,
  SalaryScreen,
  StatisticsScreen,
} from '../screens/admin';

const Tab = createBottomTabNavigator<AdminTabParamList>();

export const AdminNavigator: React.FC = () => {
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
        component={AdminDashboardScreen}
        options={{
          title: 'Tổng quan',
          tabBarIcon: ({ color, size }) => (
            <Icon source="view-dashboard" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="AttendanceCode"
        component={AttendanceCodeScreen}
        options={{
          title: 'Mã CC',
          tabBarIcon: ({ color, size }) => (
            <Icon source="qrcode" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Salary"
        component={SalaryScreen}
        options={{
          title: 'Lương',
          tabBarIcon: ({ color, size }) => (
            <Icon source="cash-multiple" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Statistics"
        component={StatisticsScreen}
        options={{
          title: 'Thống kê',
          tabBarIcon: ({ color, size }) => (
            <Icon source="chart-bar" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};
