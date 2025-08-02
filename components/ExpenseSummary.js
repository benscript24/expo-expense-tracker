import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useExpenses } from '../context/ExpenseContext';
import { useTheme } from '../context/ThemeContext';

// Get screen dimensions for responsive sizing
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Calculate responsive sizes
const getFontSize = (baseSize) => {
  const scaleFactor = Math.min(screenWidth, screenHeight) / 400;
  return Math.max(baseSize * scaleFactor, baseSize * 0.8);
};

const CustomBarChart = ({ data, theme, getFontSize }) => {
  if (data.length === 0) {
    return null;
  }

  const maxAmount = Math.max(...data.map(item => item.amount));

  return (
    <View style={styles.chartContainer}>
      {data.map((item, index) => {
        const barWidth = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;
        
        return (
          <View key={item.id} style={styles.barRow}>
            <View style={styles.barInfo}>
              <View style={[styles.categoryDot, { backgroundColor: item.color }]} />
              <Text style={[styles.categoryLabel, { fontSize: getFontSize(12), color: theme.text }]} numberOfLines={1}>
                {item.name}
              </Text>
            </View>
            
            <View style={styles.barContainer}>
              <View
                style={[
                  styles.bar,
                  {
                    backgroundColor: item.color,
                    width: `${barWidth}%`,
                  },
                ]}
              />
            </View>
            
            <Text style={[styles.amountLabel, { fontSize: getFontSize(12), color: theme.primary, fontWeight: '600' }]}>
              ₱{item.amount.toFixed(2)}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

const ExpenseSummary = () => {
  const { getTotalExpenses, getExpensesByCategory, categories, expenses } = useExpenses();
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
    console.log('ExpenseSummary: Expenses changed, updating chart data');
    prepareChartData();
  }, [selectedPeriod, expenses]); // Added expenses as dependency

  const prepareChartData = () => {
    try {
      console.log('ExpenseSummary: Preparing chart data for period:', selectedPeriod);
      console.log('ExpenseSummary: Total expenses:', expenses.length);
      
      const expensesByCategory = getExpensesByCategory(selectedPeriod);
      console.log('ExpenseSummary: Expenses by category:', expensesByCategory);
      
      const sortedCategories = Object.keys(expensesByCategory)
        .map(catId => ({
          id: catId,
          amount: expensesByCategory[catId],
          category: categories.find(c => c.id === catId) || { name: 'Unknown', color: theme.subText }
        }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

      console.log('ExpenseSummary: Sorted categories:', sortedCategories);

      if (sortedCategories.length > 0) {
        const chartDataArray = sortedCategories.map(item => ({
          id: item.id,
          name: item.category.name,
          amount: item.amount,
          color: item.category.color,
        }));

        setChartData(chartDataArray);
        console.log('ExpenseSummary: Chart data updated:', chartDataArray);
      } else {
        setChartData([]);
        console.log('ExpenseSummary: No chart data available');
      }
    } catch (error) {
      console.error('Error preparing chart data:', error);
      setChartData([]);
    }
  };

  const formatCurrency = (amount) => {
    return '₱' + parseFloat(amount).toFixed(2);
  };

  const totalExpenses = getTotalExpenses(selectedPeriod);
  console.log('ExpenseSummary: Total expenses for', selectedPeriod, ':', totalExpenses);

  return (
    <View style={styles.container}>
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <View style={styles.cardHeader}>
          <MaterialIcons name="account-balance-wallet" size={24} color={theme.primary} />
          <Text style={[styles.cardTitle, { fontSize: getFontSize(16), color: theme.subText }]}>Total Balance</Text>
        </View>
        <Text style={[styles.totalAmount, { fontSize: getFontSize(32), color: theme.text }]}>
          {formatCurrency(totalExpenses)}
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
        <View style={[styles.chartCard, { backgroundColor: theme.card }]}>
          <Text style={[styles.chartTitle, { fontSize: getFontSize(18), color: theme.text }]}>Top Categories</Text>
          <CustomBarChart 
            data={chartData} 
            theme={theme} 
            getFontSize={getFontSize}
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
  chartCard: {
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
  chartContainer: {
    marginTop: 8,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
    paddingVertical: 4,
  },
  barInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '35%',
  },
  categoryDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  categoryLabel: {
    flex: 1,
  },
  barContainer: {
    flex: 1,
    height: 20,
    backgroundColor: '#F0F0F0',
    borderRadius: 10,
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 10,
  },
  amountLabel: {
    width: '25%',
    textAlign: 'right',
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