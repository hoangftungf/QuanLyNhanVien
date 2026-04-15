import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, FlatList, RefreshControl } from 'react-native';
import { Text, SegmentedButtons, List, Divider } from 'react-native-paper';

import { Card, Button, LoadingSpinner, EmptyState } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { Salary } from '../../types';
import {
  calculateAllSalaries,
  getAllSalariesByMonth,
  getTotalMonthlySalary,
} from '../../services/salaryService';
import { formatCurrency, getCurrentMonthYear, formatMonthYear } from '../../utils/format';

export const SalaryScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [totalSalary, setTotalSalary] = useState(0);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const { month, year } = getCurrentMonthYear();
    return `${month}-${year}`;
  });

  const getMonthOptions = () => {
    const options = [];
    const now = new Date();
    for (let i = 0; i < 6; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      options.push({
        value: `${month}-${year}`,
        label: `T${month}/${year}`,
      });
    }
    return options;
  };

  const loadSalaries = useCallback(async () => {
    try {
      const [monthStr, yearStr] = selectedMonth.split('-');
      const month = parseInt(monthStr);
      const year = parseInt(yearStr);

      const [salaryList, total] = await Promise.all([
        getAllSalariesByMonth(month, year),
        getTotalMonthlySalary(month, year),
      ]);

      setSalaries(salaryList);
      setTotalSalary(total);
    } catch (error) {
      console.error('Error loading salaries:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedMonth]);

  useEffect(() => {
    loadSalaries();
  }, [loadSalaries]);

  const onRefresh = () => {
    setRefreshing(true);
    loadSalaries();
  };

  const handleCalculateAll = async () => {
    if (!user) return;

    try {
      setCalculating(true);
      const [monthStr, yearStr] = selectedMonth.split('-');
      const month = parseInt(monthStr);
      const year = parseInt(yearStr);

      await calculateAllSalaries(month, year, user.id);
      loadSalaries();
    } catch (error) {
      console.error('Error calculating salaries:', error);
    } finally {
      setCalculating(false);
    }
  };

  const renderSalaryItem = ({ item }: { item: Salary }) => (
    <List.Item
      title={item.employeeName || 'N/A'}
      description={`${item.workDays} ngày công • ${formatCurrency(item.dailyWage)}/ngày`}
      right={() => (
        <View style={styles.salaryAmount}>
          <Text style={styles.salaryText}>{formatCurrency(item.totalSalary)}</Text>
        </View>
      )}
      style={styles.salaryItem}
    />
  );

  if (loading) {
    return <LoadingSpinner message="Đang tải bảng lương..." />;
  }

  const [monthStr, yearStr] = selectedMonth.split('-');

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.monthLabel}>Chọn tháng:</Text>
        <SegmentedButtons
          value={selectedMonth}
          onValueChange={setSelectedMonth}
          buttons={getMonthOptions().slice(0, 3)}
          style={styles.segmentedButtons}
        />
      </View>

      <Card style={styles.summaryCard}>
        <View style={styles.summaryContent}>
          <Text style={styles.summaryLabel}>
            Tổng lương {formatMonthYear(parseInt(monthStr), parseInt(yearStr))}
          </Text>
          <Text style={styles.summaryValue}>{formatCurrency(totalSalary)}</Text>
          <Text style={styles.employeeCount}>
            {salaries.length} nhân viên
          </Text>
        </View>
        <Divider style={styles.divider} />
        <Button
          onPress={handleCalculateAll}
          loading={calculating}
          icon="calculator"
        >
          Tính lương tất cả
        </Button>
      </Card>

      {salaries.length === 0 ? (
        <EmptyState
          icon="cash-multiple"
          title="Chưa có bảng lương"
          message="Nhấn 'Tính lương tất cả' để tạo bảng lương cho tháng này"
        />
      ) : (
        <FlatList
          data={salaries}
          renderItem={renderSalaryItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <Text style={styles.listHeader}>Chi tiết lương nhân viên</Text>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
  },
  monthLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  segmentedButtons: {
    marginBottom: 8,
  },
  summaryCard: {
    margin: 16,
    marginTop: 0,
  },
  summaryContent: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginVertical: 8,
  },
  employeeCount: {
    fontSize: 14,
    color: '#666',
  },
  divider: {
    marginVertical: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  listHeader: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  salaryItem: {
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
