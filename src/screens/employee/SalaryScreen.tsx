import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, FlatList, RefreshControl } from 'react-native';
import { Text, SegmentedButtons, List, Divider } from 'react-native-paper';

import { Card, LoadingSpinner, EmptyState } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { Salary } from '../../types';
import { getSalary, getSalaryHistory } from '../../services/salaryService';
import { getEmployee } from '../../services/employeeService';
import { getMonthlyWorkDays } from '../../services/attendanceService';
import { formatCurrency, getCurrentMonthYear, formatMonthYear } from '../../utils/format';

export const EmployeeSalaryScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentSalary, setCurrentSalary] = useState<Salary | null>(null);
  const [salaryHistory, setSalaryHistory] = useState<Salary[]>([]);
  const [dailyWage, setDailyWage] = useState(0);
  const [currentWorkDays, setCurrentWorkDays] = useState(0);

  const loadSalaryData = useCallback(async () => {
    if (!user?.employeeId) {
      setLoading(false);
      return;
    }

    try {
      const { month, year } = getCurrentMonthYear();

      const [salary, history, employee, workDays] = await Promise.all([
        getSalary(user.employeeId, month, year),
        getSalaryHistory(user.employeeId),
        getEmployee(user.employeeId),
        getMonthlyWorkDays(user.employeeId, month, year),
      ]);

      setCurrentSalary(salary);
      setSalaryHistory(history);
      setDailyWage(employee?.dailyWage || 0);
      setCurrentWorkDays(workDays);
    } catch (error) {
      console.error('Error loading salary:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.employeeId]);

  useEffect(() => {
    loadSalaryData();
  }, [loadSalaryData]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSalaryData();
  };

  const renderSalaryItem = ({ item }: { item: Salary }) => (
    <List.Item
      title={formatMonthYear(item.month, item.year)}
      description={`${item.workDays} ngày công`}
      right={() => (
        <View style={styles.salaryAmount}>
          <Text style={styles.salaryText}>{formatCurrency(item.totalSalary)}</Text>
        </View>
      )}
      style={styles.historyItem}
    />
  );

  if (loading) {
    return <LoadingSpinner message="Đang tải thông tin lương..." />;
  }

  const { month, year } = getCurrentMonthYear();
  const estimatedSalary = currentWorkDays * dailyWage;

  return (
    <View style={styles.container}>
      <FlatList
        data={salaryHistory}
        renderItem={renderSalaryItem}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            <Card title={`Lương ${formatMonthYear(month, year)}`} style={styles.currentCard}>
              {currentSalary ? (
                <View style={styles.salaryContainer}>
                  <Text style={styles.currentSalary}>
                    {formatCurrency(currentSalary.totalSalary)}
                  </Text>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Số ngày công:</Text>
                    <Text style={styles.detailValue}>{currentSalary.workDays} ngày</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Lương/ngày:</Text>
                    <Text style={styles.detailValue}>{formatCurrency(currentSalary.dailyWage)}</Text>
                  </View>
                  <View style={styles.confirmedBadge}>
                    <Text style={styles.confirmedText}>Đã xác nhận</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.salaryContainer}>
                  <Text style={styles.estimatedLabel}>Ước tính</Text>
                  <Text style={styles.estimatedSalary}>
                    {formatCurrency(estimatedSalary)}
                  </Text>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Công hiện tại:</Text>
                    <Text style={styles.detailValue}>{currentWorkDays} ngày</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Lương/ngày:</Text>
                    <Text style={styles.detailValue}>{formatCurrency(dailyWage)}</Text>
                  </View>
                  <View style={styles.pendingBadge}>
                    <Text style={styles.pendingText}>Chưa xác nhận</Text>
                  </View>
                  <Text style={styles.noteText}>
                    Lương sẽ được tính chính thức vào cuối tháng
                  </Text>
                </View>
              )}
            </Card>

            <Divider style={styles.divider} />

            {salaryHistory.length > 0 && (
              <Text style={styles.historyTitle}>Lịch sử lương</Text>
            )}
          </>
        }
        ListEmptyComponent={
          <EmptyState
            icon="cash"
            title="Chưa có lịch sử lương"
            message="Lịch sử lương sẽ hiển thị sau khi được tính lương"
          />
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContent: {
    padding: 16,
  },
  currentCard: {
    marginBottom: 16,
  },
  salaryContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  currentSalary: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 16,
  },
  estimatedLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  estimatedSalary: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FF9800',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%',
    paddingVertical: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  confirmedBadge: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 16,
  },
  confirmedText: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  pendingBadge: {
    backgroundColor: '#fff3e0',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 16,
  },
  pendingText: {
    color: '#FF9800',
    fontWeight: '600',
  },
  noteText: {
    fontSize: 12,
    color: '#666',
    marginTop: 12,
    textAlign: 'center',
  },
  divider: {
    marginVertical: 16,
  },
  historyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  historyItem: {
    backgroundColor: '#fff',
    marginVertical: 4,
    borderRadius: 8,
  },
  salaryAmount: {
    justifyContent: 'center',
    marginRight: 8,
  },
  salaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
});
