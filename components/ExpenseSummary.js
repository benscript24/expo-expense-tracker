import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { VictoryAxis, VictoryBar, VictoryChart, VictoryTheme } from 'victory-native';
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
  const [chartData, setChartData] = useState([]);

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
    try {
      const expensesByCategory = getExpensesByCategory(selectedPeriod);
      const categoryData = [];

      const sortedCategories = Object.keys(expensesByCategory)
        .map(catId => ({
          id: catId,
          amount: expensesByCategory[catId],
          category: categories.find(c => c.id === catId) || { name: 'Unknown', color: theme.subText }
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

      const chartDataArray = sortedCategories.map((item, index) => ({
        x: index + 1,
        y: item.amount,
        label: item.category.name,
        fill: item.category.color
      }));

      setChartData(chartDataArray);
    } catch (error) {
      console.error('Error preparing chart data:', error);
      setChartData([]);
    }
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

      {chartData.length > 0 ? (
        <View style={[styles.chartContainer, { backgroundColor: theme.card }]}>
          <Text style={[styles.chartTitle, { fontSize: getFontSize(18), color: theme.text }]}>Top Categories</Text>
          <VictoryChart
            theme={VictoryTheme.material}
            domainPadding={20}
            width={chartWidth}
            height={chartHeight}
          >
            <VictoryAxis
              tickFormat={(x) => chartData[x - 1]?.label}
              style={{
                tickLabels: {
                  fontSize: getFontSize(10),
                  fill: theme.subText,
                },
                axis: {
                  stroke: theme.border,
                },
              }}
            />
            <VictoryAxis
              dependentAxis
              tickFormat={(x) => `₱${x}`}
              style={{
                tickLabels: {
                  fontSize: getFontSize(10),
                  fill: theme.subText,
                },
                axis: {
                  stroke: theme.border,
                },
              }}
            />
            <VictoryBar
              data={chartData}
              x="x"
              y="y"
              labels={({ datum }) => `₱${datum.y}`}
              labelComponent={
                <VictoryBar
                  style={{
                    labels: {
                      fontSize: getFontSize(10),
                      fill: theme.text,
                    },
                  }}
                />
              }
              style={{
                data: {
                  fill: ({ datum }) => datum.fill,
                },
              }}
            />
          </VictoryChart>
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