import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './types';
import { AdminNavigator } from './AdminNavigator';
import { EmployeeNavigator } from './EmployeeNavigator';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { LoadingSpinner } from '../components';
import { useAuthStore } from '../store/authStore';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  const { isAuthenticated, isLoading, user, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, []);

  if (isLoading) {
    return <LoadingSpinner message="Đang kiểm tra đăng nhập..." />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={LoginScreen} />
        ) : user?.role === 'admin' ? (
          <Stack.Screen name="AdminMain" component={AdminNavigator} />
        ) : (
          <Stack.Screen name="EmployeeMain" component={EmployeeNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};
