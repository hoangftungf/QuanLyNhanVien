import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl } from 'react-native';
import { Text, List, Divider } from 'react-native-paper';

import { Card, Button, LoadingSpinner, ConfirmDialog } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { DailyCode } from '../../types';
import {
  getTodayActiveCode,
  createDailyCode,
  getCodeHistory,
} from '../../services/dailyCodeService';
import { getTodayAttendanceCount } from '../../services/attendanceService';
import { formatDate, formatTime } from '../../utils/format';

export const AttendanceCodeScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [todayCode, setTodayCode] = useState<DailyCode | null>(null);
  const [codeHistory, setCodeHistory] = useState<DailyCode[]>([]);
  const [todayCount, setTodayCount] = useState(0);
  const [confirmVisible, setConfirmVisible] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [code, history, count] = await Promise.all([
        getTodayActiveCode(),
        getCodeHistory(10),
        getTodayAttendanceCount(),
      ]);
      setTodayCode(code);
      setCodeHistory(history);
      setTodayCount(count);
    } catch (error) {
      console.error('Error loading codes:', error);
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

  const handleGenerateCode = async () => {
    if (!user) return;

    try {
      setGenerating(true);
      const newCode = await createDailyCode(user.id);
      setTodayCode(newCode);
      setConfirmVisible(false);
      loadData();
    } catch (error) {
      console.error('Error generating code:', error);
    } finally {
      setGenerating(false);
    }
  };

  const confirmGenerateCode = () => {
    if (todayCode) {
      setConfirmVisible(true);
    } else {
      handleGenerateCode();
    }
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
        <Card title="Mã chấm công hôm nay" style={styles.mainCard}>
          <View style={styles.codeContainer}>
            {todayCode ? (
              <>
                <Text style={styles.codeText}>{todayCode.code}</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>Đang hoạt động</Text>
                </View>
                <Text style={styles.dateText}>
                  Ngày: {formatDate(todayCode.date)}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.noCodeText}>Chưa có mã</Text>
                <Text style={styles.hintText}>
                  Tạo mã mới để nhân viên có thể chấm công
                </Text>
              </>
            )}
          </View>

          <Button
            onPress={confirmGenerateCode}
            loading={generating}
            icon={todayCode ? 'refresh' : 'plus'}
            style={styles.generateButton}
          >
            {todayCode ? 'Tạo mã mới' : 'Tạo mã chấm công'}
          </Button>
        </Card>

        <Card title="Thống kê hôm nay" style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{todayCount}</Text>
              <Text style={styles.statLabel}>Đã check-in</Text>
            </View>
          </View>
        </Card>

        <Divider style={styles.divider} />

        <Text style={styles.sectionTitle}>Lịch sử mã gần đây</Text>

        {codeHistory.map((code) => (
          <List.Item
            key={code.id}
            title={code.code}
            description={formatDate(code.date)}
            left={(props) => (
              <List.Icon
                {...props}
                icon={code.isActive ? 'check-circle' : 'close-circle'}
                color={code.isActive ? '#4CAF50' : '#999'}
              />
            )}
            right={() => (
              <Text style={[styles.historyStatus, !code.isActive && styles.inactive]}>
                {code.isActive ? 'Active' : 'Expired'}
              </Text>
            )}
            style={styles.historyItem}
          />
        ))}
      </ScrollView>

      <ConfirmDialog
        visible={confirmVisible}
        title="Tạo mã mới?"
        message="Mã hiện tại sẽ bị vô hiệu hóa. Nhân viên sẽ cần sử dụng mã mới để chấm công."
        confirmLabel="Tạo mới"
        onConfirm={handleGenerateCode}
        onCancel={() => setConfirmVisible(false)}
        loading={generating}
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
  },
  mainCard: {
    marginBottom: 16,
  },
  codeContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  codeText: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#D32F2F',
    letterSpacing: 12,
  },
  statusBadge: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 16,
  },
  statusText: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  dateText: {
    color: '#666',
    marginTop: 8,
  },
  noCodeText: {
    fontSize: 24,
    color: '#999',
  },
  hintText: {
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
  },
  generateButton: {
    marginTop: 16,
  },
  statsCard: {
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  statItem: {
    alignItems: 'center',
    padding: 16,
  },
  statValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  divider: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  historyItem: {
    backgroundColor: '#fff',
    marginVertical: 4,
    borderRadius: 8,
  },
  historyStatus: {
    color: '#4CAF50',
    fontSize: 12,
    alignSelf: 'center',
    marginRight: 8,
  },
  inactive: {
    color: '#999',
  },
});
