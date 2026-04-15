import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl } from 'react-native';
import { Text, FAB, Divider } from 'react-native-paper';

import { StatCard, Card, LoadingSpinner } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { getEmployeeCount } from '../../services/employeeService';
import { getTodayAttendanceCount } from '../../services/attendanceService';
import { getTodayActiveCode } from '../../services/dailyCodeService';
import { getTotalMonthlySalary } from '../../services/salaryService';
import { formatCurrency, getCurrentMonthYear } from '../../utils/format';
import { DailyCode } from '../../types';

export const AdminDashboardScreen: React.FC = () => {
  const { user, logout } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalEmployees: 0,
    todayAttendance: 0,
    totalSalary: 0,
  });
  const [todayCode, setTodayCode] = useState<DailyCode | null>(null);

  const loadData = useCallback(async () => {
    try {
      const { month, year } = getCurrentMonthYear();
      const [employees, attendance, salary, code] = await Promise.all([
        getEmployeeCount(),
        getTodayAttendanceCount(),
        getTotalMonthlySalary(month, year),
        getTodayActiveCode(),
      ]);

      setStats({
        totalEmployees: employees,
        todayAttendance: attendance,
        totalSalary: salary,
      });
      setTodayCode(code);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return <LoadingSpinner message="Đang tải dữ liệu..." />;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.greeting}>Xin chào,</Text>
          <Text style={styles.userName}>{user?.email}</Text>
        </View>

        <View style={styles.statsRow}>
          <StatCard
            title="Tổng nhân viên"
            value={stats.totalEmployees}
            color="#2196F3"
          />
          <StatCard
            title="Check-in hôm nay"
            value={stats.todayAttendance}
            color="#4CAF50"
          />
        </View>

        <Card title="Mã chấm công hôm nay" style={styles.codeCard}>
          {todayCode ? (
            <View style={styles.codeContainer}>
              <Text style={styles.codeText}>{todayCode.code}</Text>
              <Text style={styles.codeStatus}>Đang hoạt động</Text>
            </View>
          ) : (
            <View style={styles.codeContainer}>
              <Text style={styles.noCodeText}>Chưa tạo mã</Text>
              <Text style={styles.codeHint}>
                Vào tab "Mã CC" để tạo mã mới
              </Text>
            </View>
          )}
        </Card>

        <Card title="Tổng lương tháng này" style={styles.salaryCard}>
          <Text style={styles.salaryText}>
            {formatCurrency(stats.totalSalary)}
          </Text>
        </Card>

        <Divider style={styles.divider} />

        <View style={styles.quickActions}>
          <Text style={styles.sectionTitle}>Thao tác nhanh</Text>
          <Text style={styles.hint}>
            Sử dụng các tab bên dưới để quản lý nhân viên, chấm công và lương
          </Text>
        </View>
      </ScrollView>

      <FAB
        icon="logout"
        style={styles.fab}
        onPress={logout}
        label="Đăng xuất"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  header: {
    marginBottom: 24,
  },
  greeting: {
    fontSize: 16,
    color: '#666',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  codeCard: {
    marginBottom: 16,
  },
  codeContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  codeText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#D32F2F',
    letterSpacing: 8,
  },
  codeStatus: {
    fontSize: 14,
    color: '#4CAF50',
    marginTop: 8,
  },
  noCodeText: {
    fontSize: 18,
    color: '#999',
  },
  codeHint: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  salaryCard: {
    marginBottom: 16,
  },
  salaryText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
    textAlign: 'center',
    paddingVertical: 8,
  },
  divider: {
    marginVertical: 16,
  },
  quickActions: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  hint: {
    fontSize: 14,
    color: '#666',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#f44336',
  },
});
