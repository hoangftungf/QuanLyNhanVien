import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl } from 'react-native';
import { Text, FAB, Divider, Icon } from 'react-native-paper';

import { Card, StatCard, LoadingSpinner, Button } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { Attendance } from '../../types';
import { getTodayAttendance, getMonthlyWorkDays } from '../../services/attendanceService';
import { getEmployee } from '../../services/employeeService';
import { getSalary } from '../../services/salaryService';
import { formatCurrency, formatTime, getCurrentMonthYear } from '../../utils/format';

export const EmployeeDashboardScreen: React.FC = () => {
  const { user, logout } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [employeeName, setEmployeeName] = useState('');
  const [monthlyWorkDays, setMonthlyWorkDays] = useState(0);
  const [estimatedSalary, setEstimatedSalary] = useState(0);
  const [dailyWage, setDailyWage] = useState(0);

  const loadData = useCallback(async () => {
    if (!user?.employeeId) {
      setLoading(false);
      return;
    }

    try {
      const { month, year } = getCurrentMonthYear();

      const [attendance, employee, workDays, salary] = await Promise.all([
        getTodayAttendance(user.employeeId),
        getEmployee(user.employeeId),
        getMonthlyWorkDays(user.employeeId, month, year),
        getSalary(user.employeeId, month, year),
      ]);

      setTodayAttendance(attendance);
      setEmployeeName(employee?.fullName || '');
      setDailyWage(employee?.dailyWage || 0);
      setMonthlyWorkDays(workDays);

      if (salary) {
        setEstimatedSalary(salary.totalSalary);
      } else if (employee) {
        setEstimatedSalary(workDays * employee.dailyWage);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.employeeId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  if (loading) {
    return <LoadingSpinner message="Đang tải..." />;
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
          <Text style={styles.userName}>{employeeName || user?.email}</Text>
        </View>

        <Card title="Trạng thái hôm nay" style={styles.statusCard}>
          <View style={styles.statusContainer}>
            {todayAttendance ? (
              <>
                <View style={styles.checkedInBadge}>
                  <Icon source="check-circle" size={48} color="#4CAF50" />
                </View>
                <Text style={styles.checkedInText}>Đã chấm công</Text>
                <Text style={styles.checkInTime}>
                  Giờ vào: {formatTime(todayAttendance.checkInTime)}
                </Text>
                <View style={[
                  styles.statusBadge,
                  todayAttendance.status === 'late' && styles.lateBadge
                ]}>
                  <Text style={[
                    styles.statusBadgeText,
                    todayAttendance.status === 'late' && styles.lateText
                  ]}>
                    {todayAttendance.status === 'present' ? 'Đúng giờ' : 'Đi muộn'}
                  </Text>
                </View>
              </>
            ) : (
              <>
                <View style={styles.notCheckedBadge}>
                  <Icon source="clock-outline" size={48} color="#FF9800" />
                </View>
                <Text style={styles.notCheckedText}>Chưa chấm công</Text>
                <Text style={styles.hint}>
                  Vào tab "Check-in" để chấm công
                </Text>
              </>
            )}
          </View>
        </Card>

        <View style={styles.statsRow}>
          <StatCard
            title="Công tháng này"
            value={monthlyWorkDays}
            color="#2196F3"
          />
          <StatCard
            title="Lương/ngày"
            value={formatCurrency(dailyWage)}
            color="#9C27B0"
          />
        </View>

        <Card title="Lương ước tính tháng này" style={styles.salaryCard}>
          <View style={styles.salaryContainer}>
            <Text style={styles.salaryAmount}>
              {formatCurrency(estimatedSalary)}
            </Text>
            <Text style={styles.salaryNote}>
              = {monthlyWorkDays} ngày x {formatCurrency(dailyWage)}
            </Text>
          </View>
        </Card>

        <Divider style={styles.divider} />

        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Thông tin</Text>
          <Text style={styles.infoText}>
            Lương chính thức sẽ được tính và cập nhật bởi quản trị viên vào cuối tháng.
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
  statusCard: {
    marginBottom: 16,
  },
  statusContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  checkedInBadge: {
    marginBottom: 12,
  },
  checkedInText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#4CAF50',
  },
  checkInTime: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },
  statusBadge: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 12,
  },
  statusBadgeText: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  lateBadge: {
    backgroundColor: '#fff3e0',
  },
  lateText: {
    color: '#FF9800',
  },
  notCheckedBadge: {
    marginBottom: 12,
  },
  notCheckedText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FF9800',
  },
  hint: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  salaryCard: {
    marginBottom: 16,
  },
  salaryContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  salaryAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  salaryNote: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  divider: {
    marginVertical: 16,
  },
  infoSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    backgroundColor: '#f44336',
  },
});
