import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Text, Icon } from 'react-native-paper';

import { Card, Button, Input, AlertDialog } from '../../components';
import { useAuthStore } from '../../store/authStore';
import { Attendance } from '../../types';
import { checkIn, getTodayAttendance } from '../../services/attendanceService';
import { formatTime } from '../../utils/format';

export const CheckInScreen: React.FC = () => {
  const { user } = useAuthStore();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const checkTodayStatus = useCallback(async () => {
    if (!user?.employeeId) return;

    try {
      const attendance = await getTodayAttendance(user.employeeId);
      setTodayAttendance(attendance);
    } catch (error) {
      console.error('Error checking status:', error);
    } finally {
      setCheckingStatus(false);
    }
  }, [user?.employeeId]);

  useEffect(() => {
    checkTodayStatus();
  }, [checkTodayStatus]);

  const handleCheckIn = async () => {
    if (!user?.employeeId) {
      setAlertTitle('Lỗi');
      setAlertMessage('Không tìm thấy thông tin nhân viên');
      setIsSuccess(false);
      setAlertVisible(true);
      return;
    }

    if (code.trim().length !== 6) {
      setAlertTitle('Lỗi');
      setAlertMessage('Vui lòng nhập đủ 6 ký tự mã chấm công');
      setIsSuccess(false);
      setAlertVisible(true);
      return;
    }

    try {
      setLoading(true);
      const attendance = await checkIn(user.employeeId, code.trim().toUpperCase());
      setTodayAttendance(attendance);
      setCode('');
      setAlertTitle('Thành công');
      setAlertMessage(
        `Chấm công thành công!\nGiờ vào: ${formatTime(attendance.checkInTime)}\nTrạng thái: ${attendance.status === 'present' ? 'Đúng giờ' : 'Đi muộn'}`
      );
      setIsSuccess(true);
      setAlertVisible(true);
    } catch (error: any) {
      setAlertTitle('Lỗi');
      setAlertMessage(error.message || 'Có lỗi xảy ra khi chấm công');
      setIsSuccess(false);
      setAlertVisible(true);
    } finally {
      setLoading(false);
    }
  };

  if (checkingStatus) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Đang kiểm tra...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {todayAttendance ? (
          <Card style={styles.successCard}>
            <View style={styles.successContainer}>
              <Icon source="check-circle" size={80} color="#4CAF50" />
              <Text style={styles.successTitle}>Đã chấm công!</Text>
              <Text style={styles.successTime}>
                Giờ vào: {formatTime(todayAttendance.checkInTime)}
              </Text>
              <View style={[
                styles.statusBadge,
                todayAttendance.status === 'late' && styles.lateBadge
              ]}>
                <Text style={[
                  styles.statusText,
                  todayAttendance.status === 'late' && styles.lateText
                ]}>
                  {todayAttendance.status === 'present' ? 'Đúng giờ' : 'Đi muộn'}
                </Text>
              </View>
              <Text style={styles.note}>
                Bạn đã chấm công hôm nay. Hẹn gặp lại ngày mai!
              </Text>
            </View>
          </Card>
        ) : (
          <>
            <Card style={styles.infoCard}>
              <View style={styles.infoContainer}>
                <Icon source="information" size={24} color="#2196F3" />
                <Text style={styles.infoText}>
                  Nhập mã chấm công do quản lý cung cấp để xác nhận đi làm hôm nay
                </Text>
              </View>
            </Card>

            <Card title="Nhập mã chấm công" style={styles.inputCard}>
              <View style={styles.codeInputContainer}>
                <Input
                  label="Mã chấm công (6 ký tự)"
                  value={code}
                  onChangeText={(text) => setCode(text.toUpperCase().slice(0, 6))}
                  autoCapitalize="characters"
                  style={styles.codeInput}
                />

                <Text style={styles.codePreview}>
                  {code.padEnd(6, '_').split('').join(' ')}
                </Text>

                <Button
                  onPress={handleCheckIn}
                  loading={loading}
                  disabled={code.length !== 6}
                  icon="check"
                  style={styles.checkInButton}
                >
                  Chấm công
                </Button>
              </View>
            </Card>

            <Card style={styles.tipsCard}>
              <Text style={styles.tipsTitle}>Lưu ý:</Text>
              <Text style={styles.tipsText}>
                • Mã chấm công được tạo mới mỗi ngày{'\n'}
                • Liên hệ quản lý để lấy mã nếu bạn chưa có{'\n'}
                • Check-in sau 9:00 sáng sẽ được tính là đi muộn
              </Text>
            </Card>
          </>
        )}
      </ScrollView>

      <AlertDialog
        visible={alertVisible}
        title={alertTitle}
        message={alertMessage}
        onDismiss={() => setAlertVisible(false)}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  successCard: {
    marginBottom: 16,
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginTop: 16,
  },
  successTime: {
    fontSize: 18,
    color: '#666',
    marginTop: 8,
  },
  statusBadge: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 16,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4CAF50',
  },
  lateBadge: {
    backgroundColor: '#fff3e0',
  },
  lateText: {
    color: '#FF9800',
  },
  note: {
    fontSize: 14,
    color: '#666',
    marginTop: 24,
    textAlign: 'center',
  },
  infoCard: {
    marginBottom: 16,
    backgroundColor: '#e3f2fd',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
  },
  infoText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#1976D2',
  },
  inputCard: {
    marginBottom: 16,
  },
  codeInputContainer: {
    paddingVertical: 16,
  },
  codeInput: {
    marginBottom: 16,
  },
  codePreview: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 8,
    color: '#D32F2F',
    marginBottom: 24,
    fontFamily: 'monospace',
  },
  checkInButton: {
    marginTop: 8,
  },
  tipsCard: {
    backgroundColor: '#fff8e1',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#f57c00',
  },
  tipsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 22,
  },
});
