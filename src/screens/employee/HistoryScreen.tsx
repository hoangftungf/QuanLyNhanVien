import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, FlatList, RefreshControl } from 'react-native';
import { Text, SegmentedButtons, List, Chip } from 'react-native-paper';

import { Card, LoadingSpinner, EmptyState } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { Attendance } from '../../types';
import { getAttendanceHistory, getMonthlyWorkDays } from '../../services/attendanceService';
import { formatDate, formatTime, getCurrentMonthYear } from '../../utils/format';
import { STATUS_COLORS } from '../../utils/constants';

export const HistoryScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [monthlyWorkDays, setMonthlyWorkDays] = useState(0);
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

  const loadHistory = useCallback(async () => {
    if (!user?.employeeId) {
      setLoading(false);
      return;
    }

    try {
      const [monthStr, yearStr] = selectedMonth.split('-');
      const month = parseInt(monthStr);
      const year = parseInt(yearStr);

      const [history, workDays] = await Promise.all([
        getAttendanceHistory(user.employeeId, month, year),
        getMonthlyWorkDays(user.employeeId, month, year),
      ]);

      setAttendances(history);
      setMonthlyWorkDays(workDays);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.employeeId, selectedMonth]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const onRefresh = () => {
    setRefreshing(true);
    loadHistory();
  };

  const renderAttendanceItem = ({ item }: { item: Attendance }) => (
    <List.Item
      title={formatDate(item.date)}
      description={`Check-in: ${formatTime(item.checkInTime)}`}
      left={(props) => (
        <List.Icon
          {...props}
          icon="check-circle"
          color={STATUS_COLORS[item.status]}
        />
      )}
      right={() => (
        <Chip
          style={[
            styles.statusChip,
            { backgroundColor: `${STATUS_COLORS[item.status]}20` }
          ]}
          textStyle={{ color: STATUS_COLORS[item.status], fontSize: 12 }}
        >
          {item.status === 'present' ? 'Đúng giờ' : 'Muộn'}
        </Chip>
      )}
      style={styles.listItem}
    />
  );

  if (loading) {
    return <LoadingSpinner message="Đang tải lịch sử..." />;
  }

  const [monthStr, yearStr] = selectedMonth.split('-');
  const presentCount = attendances.filter(a => a.status === 'present').length;
  const lateCount = attendances.filter(a => a.status === 'late').length;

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
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryValue}>{monthlyWorkDays}</Text>
            <Text style={styles.summaryLabel}>Tổng công</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: STATUS_COLORS.present }]}>
              {presentCount}
            </Text>
            <Text style={styles.summaryLabel}>Đúng giờ</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: STATUS_COLORS.late }]}>
              {lateCount}
            </Text>
            <Text style={styles.summaryLabel}>Đi muộn</Text>
          </View>
        </View>
      </Card>

      {attendances.length === 0 ? (
        <EmptyState
          icon="calendar-blank"
          title="Chưa có dữ liệu"
          message={`Không có lịch sử chấm công trong tháng ${monthStr}/${yearStr}`}
        />
      ) : (
        <FlatList
          data={attendances}
          renderItem={renderAttendanceItem}
          keyExtractor={(item) => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <Text style={styles.listHeader}>
              Chi tiết chấm công tháng {monthStr}/{yearStr}
            </Text>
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
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
  },
  summaryItem: {
    alignItems: 'center',
    flex: 1,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#e0e0e0',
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
  listItem: {
    backgroundColor: '#fff',
    marginVertical: 4,
    borderRadius: 8,
  },
  statusChip: {
    alignSelf: 'center',
    marginRight: 8,
  },
});
