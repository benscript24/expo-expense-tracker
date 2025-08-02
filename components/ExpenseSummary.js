import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { useExpenses } from '../context/ExpenseContext';
import { useTheme } from '../context/ThemeContext';

// Get screen dimensions for responsive sizing
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Calculate responsive sizes
const getFontSize = (baseSize) => {
  const scaleFactor = Math.min(screenWidth, screenHeight) / 400;
  return Math.max(baseSize * scaleFactor, baseSize * 0.8);
};

const ExpenseSummary = () => {
  const { getTotalExpenses, getExpensesByCategory, categories } = useExpenses();
  const { theme } = useTheme();
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [chartData, setChartData] = useState(null);

  const periods = [
    { id: 'day', label: 'Today' },
    { id: 'week', label: 'Week' },
    { id: 'month', label: 'Month' },
    { id: 'year', label: 'Year' },
    { id: 'all', label: 'All' },
  ];

  useEffect(() => {
    prepareChartData();
  }, [selectedPeriod]);

  const prepareChartData = () => {
    const expensesByCategory = getExpensesByCategory(selectedPeriod);
    const categoryData = [];
    const categoryColors = [];
    const categoryLabels = [];

    const sortedCategories = Object.keys(expensesByCategory)
      .map(catId => ({
        id: catId,
        amount: expensesByCategory[catId],
        category: categories.find(c => c.id === catId) || { name: 'Unknown', color: theme.subText }
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    sortedCategories.forEach(item => {
      categoryData.push(item.amount);
      categoryColors.push(item.category.color);
      categoryLabels.push(item.category.name);
    });

    setChartData({
      labels: categoryLabels,
      datasets: [
        {
          data: categoryData.length > 0 ? categoryData : [0],
          colors: categoryColors.length > 0
            ? categoryColors.map(color => () => color)
            : [() => theme.subText]
        }
      ]
    });
  };

  const formatCurrency = (amount) => {
    return '₱' + parseFloat(amount).toFixed(2);
  };

  const chartWidth = screenWidth - 40;
  const chartHeight = Math.min(220, screenHeight * 0.25);

  return (
    <View style={styles.container}>
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <View style={styles.cardHeader}>
          <MaterialIcons name="account-balance-wallet" size={24} color={theme.primary} />
          <Text style={[styles.cardTitle, { fontSize: getFontSize(16), color: theme.subText }]}>Total Balance</Text>
        </View>
        <Text style={[styles.totalAmount, { fontSize: getFontSize(32), color: theme.text }]}>
          {formatCurrency(getTotalExpenses(selectedPeriod))}
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.periodSelector, { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F5F5F5' }]}
      >
        {periods.map(period => (
          <TouchableOpacity
            key={period.id}
            style={[
              styles.periodButton,
              selectedPeriod === period.id && [styles.periodButtonActive, { backgroundColor: theme.card }]
            ]}
            onPress={() => setSelectedPeriod(period.id)}
          >
            <Text
              style={[
                styles.periodButtonText,
                { color: theme.subText, fontSize: getFontSize(14) },
                selectedPeriod === period.id && { color: theme.primary, fontWeight: '600' }
              ]}
            >
              {period.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {chartData && chartData.datasets[0].data.some(value => value > 0) ? (
        <View style={[styles.chartContainer, { backgroundColor: theme.card }]}>
          <Text style={[styles.chartTitle, { fontSize: getFontSize(18), color: theme.text }]}>Top Categories</Text>
          <BarChart
            data={chartData}
            width={chartWidth}
            height={chartHeight}
            yAxisLabel="₱"
            chartConfig={{
              backgroundColor: theme.card,
              backgroundGradientFrom: theme.card,
              backgroundGradientTo: theme.card,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(${theme.name === 'dark' ? '140, 130, 255' : '108, 92, 231'}, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(${theme.name === 'dark' ? '255, 255, 255' : '0, 0, 0'}, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              barPercentage: 0.7,
              propsForLabels: {
                fontSize: getFontSize(10),
              }
            }}
            style={styles.chart}
            showValuesOnTopOfBars={true}
            fromZero={true}
            withInnerLines={false}
          />
        </View>
      ) : (
        <View style={[styles.noDataContainer, { backgroundColor: theme.card }]}>
          <MaterialIcons name="bar-chart" size={48} color={theme.border} />
          <Text style={[styles.noDataText, { fontSize: getFontSize(16), color: theme.subText }]}>No expense data available for this period</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: '3%',
    marginVertical: 8,
    width: '94%',
  },
  card: {
    borderRadius: 20,
    padding: '5%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    marginLeft: 8,
  },
  totalAmount: {
    fontWeight: 'bold',
  },
  periodSelector: {
    borderRadius: 12,
    padding: 4,
    marginTop: 20,
    marginBottom: 16,
  },
  periodButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    borderRadius: 10,
    marginHorizontal: 2,
  },
  periodButtonActive: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  periodButtonText: {
  },
  chartContainer: {
    borderRadius: 20,
    padding: '4%',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  chartTitle: {
    fontWeight: '600',
    marginBottom: 16,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  noDataContainer: {
    borderRadius: 20,
    padding: '8%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  noDataText: {
    textAlign: 'center',
    marginTop: 12,
  },
});

export default ExpenseSummary; 