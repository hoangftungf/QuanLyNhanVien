import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl, Dimensions } from 'react-native';
import { Text, SegmentedButtons, Divider } from 'react-native-paper';
import { BarChart, PieChart } from 'react-native-chart-kit';

import { Card, StatCard, LoadingSpinner } from '../../components';
import { getEmployeeCount } from '../../services/employeeService';
import { getAllSalariesByMonth, getTotalMonthlySalary } from '../../services/salaryService';
import { formatCurrency, getCurrentMonthYear, formatMonthYear } from '../../utils/format';

const screenWidth = Dimensions.get('window').width;

export const StatisticsScreen: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const { month, year } = getCurrentMonthYear();
    return `${month}-${year}`;
  });

  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalSalary: 0,
    avgWorkDays: 0,
    avgSalary: 0,
  });

  const [salaryData, setSalaryData] = useState<{ name: string; salary: number }[]>([]);

  const getMonthOptions = () => {
    const options = [];
    const now = new Date();
    for (let i = 0; i < 3; i++) {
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

  const loadStats = useCallback(async () => {
    try {
      const [monthStr, yearStr] = selectedMonth.split('-');
      const month = parseInt(monthStr);
      const year = parseInt(yearStr);

      const [employeeCount, salaries, totalSalary] = await Promise.all([
        getEmployeeCount(),
        getAllSalariesByMonth(month, year),
        getTotalMonthlySalary(month, year),
      ]);

      const totalWorkDays = salaries.reduce((sum, s) => sum + s.workDays, 0);
      const avgWorkDays = salaries.length > 0 ? totalWorkDays / salaries.length : 0;
      const avgSalary = salaries.length > 0 ? totalSalary / salaries.length : 0;

      setStats({
        totalEmployees: employeeCount,
        totalSalary,
        avgWorkDays: Math.round(avgWorkDays * 10) / 10,
        avgSalary: Math.round(avgSalary),
      });

      // Top 5 salaries for chart
      const topSalaries = salaries
        .sort((a, b) => b.totalSalary - a.totalSalary)
        .slice(0, 5)
        .map((s) => ({
          name: s.employeeName?.split(' ').pop() || 'N/A',
          salary: s.totalSalary,
        }));

      setSalaryData(topSalaries);
    } catch (error) {
      console.error('Error loading statistics:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedMonth]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(98, 0, 238, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForLabels: {
      fontSize: 10,
    },
  };

  if (loading) {
    return <LoadingSpinner message="Đang tải thống kê..." />;
  }

  const [monthStr, yearStr] = selectedMonth.split('-');

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.monthSelector}>
          <SegmentedButtons
            value={selectedMonth}
            onValueChange={setSelectedMonth}
            buttons={getMonthOptions()}
          />
        </View>

        <Text style={styles.periodLabel}>
          Thống kê {formatMonthYear(parseInt(monthStr), parseInt(yearStr))}
        </Text>

        <View style={styles.statsGrid}>
          <StatCard
            title="Tổng nhân viên"
            value={stats.totalEmployees}
            color="#2196F3"
          />
          <StatCard
            title="Công TB/người"
            value={stats.avgWorkDays}
            color="#FF9800"
          />
        </View>

        <View style={styles.statsGrid}>
          <StatCard
            title="Tổng lương"
            value={formatCurrency(stats.totalSalary)}
            color="#4CAF50"
          />
          <StatCard
            title="Lương TB/người"
            value={formatCurrency(stats.avgSalary)}
            color="#9C27B0"
          />
        </View>

        <Divider style={styles.divider} />

        {salaryData.length > 0 && (
          <Card title="Top 5 lương cao nhất" style={styles.chartCard}>
            <BarChart
              data={{
                labels: salaryData.map((d) => d.name),
                datasets: [
                  {
                    data: salaryData.map((d) => d.salary / 1000000),
                  },
                ],
              }}
              width={screenWidth - 64}
              height={220}
              yAxisLabel=""
              yAxisSuffix="M"
              chartConfig={chartConfig}
              style={styles.chart}
              showValuesOnTopOfBars
            />
            <Text style={styles.chartNote}>Đơn vị: Triệu VND</Text>
          </Card>
        )}

        <Card title="Phân bố công làm việc" style={styles.chartCard}>
          <View style={styles.workDistribution}>
            <View style={styles.distItem}>
              <View style={[styles.distBar, { backgroundColor: '#4CAF50', width: '80%' }]} />
              <Text style={styles.distLabel}>Đủ công (22+ ngày)</Text>
            </View>
            <View style={styles.distItem}>
              <View style={[styles.distBar, { backgroundColor: '#FF9800', width: '60%' }]} />
              <Text style={styles.distLabel}>Trung bình (15-21 ngày)</Text>
            </View>
            <View style={styles.distItem}>
              <View style={[styles.distBar, { backgroundColor: '#F44336', width: '30%' }]} />
              <Text style={styles.distLabel}>Ít công (&lt;15 ngày)</Text>
            </View>
          </View>
        </Card>
      </ScrollView>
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
  monthSelector: {
    marginBottom: 16,
  },
  periodLabel: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  divider: {
    marginVertical: 16,
  },
  chartCard: {
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  chartNote: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
  },
  workDistribution: {
    paddingVertical: 8,
  },
  distItem: {
    marginVertical: 8,
  },
  distBar: {
    height: 24,
    borderRadius: 4,
    marginBottom: 4,
  },
  distLabel: {
    fontSize: 12,
    color: '#666',
  },
});
