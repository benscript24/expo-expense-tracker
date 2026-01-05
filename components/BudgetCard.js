import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useExpenses } from '../context/ExpenseContext';
import { useTheme } from '../context/ThemeContext';

// Get screen dimensions for responsive sizing
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Calculate responsive sizes
const getFontSize = (baseSize) => {
  const scaleFactor = Math.min(screenWidth, screenHeight) / 400;
  return Math.max(baseSize * scaleFactor, baseSize * 0.8);
};

const BudgetCard = ({ onPress }) => {
  const { budget, getCurrentMonthExpenses, getRemainingBudget, getBudgetPercentage } = useExpenses();
  const { theme } = useTheme();

  if (!budget) {
    return (
      <View style={[styles.container, { backgroundColor: theme.card }]}>
        <View style={styles.cardHeader}>
          <MaterialIcons name="account-balance-wallet" size={24} color={theme.primary} />
          <Text style={[styles.cardTitle, { fontSize: getFontSize(16), color: theme.subText }]}>Monthly Budget</Text>
        </View>
        <Text style={[styles.noBudgetText, { fontSize: getFontSize(14), color: theme.subText }]}>
          No budget set for this month
        </Text>
        {onPress && (
          <TouchableOpacity 
            style={[styles.setBudgetButton, { backgroundColor: theme.primary }]}
            onPress={onPress}
          >
            <MaterialIcons name="add" size={getFontSize(18)} color="white" />
            <Text style={[styles.setBudgetButtonText, { fontSize: getFontSize(14) }]}>Set Budget</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  const spent = getCurrentMonthExpenses();
  const remaining = getRemainingBudget();
  const percentage = getBudgetPercentage();
  
  // Determine color based on percentage used
  let progressColor = theme.success; // Green
  let statusText = 'On Track';
  
  if (percentage >= 90) {
    progressColor = theme.danger; // Red
    statusText = 'Over Budget';
  } else if (percentage >= 75) {
    progressColor = theme.warning; // Yellow/Orange
    statusText = 'Warning';
  } else if (percentage >= 50) {
    progressColor = theme.info; // Blue
    statusText = 'Good';
  }

  const formatCurrency = (amount) => {
    return '₱' + parseFloat(Math.abs(amount)).toFixed(2);
  };

  const getMonthName = () => {
    const now = new Date();
    return now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <TouchableOpacity 
      style={[styles.container, { backgroundColor: theme.card }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <MaterialIcons name="account-balance-wallet" size={24} color={theme.primary} />
        <Text style={[styles.cardTitle, { fontSize: getFontSize(16), color: theme.subText }]}>Monthly Budget</Text>
        <Text style={[styles.monthText, { fontSize: getFontSize(12), color: theme.subText }]}>{getMonthName()}</Text>
      </View>

      <View style={styles.budgetRow}>
        <View style={styles.budgetInfo}>
          <Text style={[styles.budgetLabel, { fontSize: getFontSize(14), color: theme.subText }]}>Budget</Text>
          <Text style={[styles.budgetAmount, { fontSize: getFontSize(24), color: theme.text }]}>
            {formatCurrency(budget.amount)}
          </Text>
        </View>
        <View style={styles.budgetInfo}>
          <Text style={[styles.budgetLabel, { fontSize: getFontSize(14), color: theme.subText }]}>Remaining</Text>
          <Text style={[
            styles.remainingAmount, 
            { 
              fontSize: getFontSize(24), 
              color: remaining >= 0 ? theme.success : theme.danger 
            }
          ]}>
            {formatCurrency(remaining)}
          </Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressHeader}>
          <Text style={[styles.progressLabel, { fontSize: getFontSize(12), color: theme.subText }]}>Spent: {formatCurrency(spent)}</Text>
          <Text style={[styles.progressPercentage, { fontSize: getFontSize(12), color: progressColor, fontWeight: '600' }]}>
            {percentage.toFixed(1)}%
          </Text>
        </View>
        <View style={[styles.progressBarContainer, { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F0F0F0' }]}>
          <View 
            style={[
              styles.progressBar, 
              { 
                width: `${Math.min(percentage, 100)}%`,
                backgroundColor: progressColor
              }
            ]} 
          />
        </View>
        <Text style={[styles.statusText, { fontSize: getFontSize(12), color: progressColor }]}>
          {statusText}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 20,
    padding: '5%',
    marginHorizontal: '3%',
    marginVertical: 8,
    width: '94%',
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
    marginBottom: 16,
  },
  cardTitle: {
    marginLeft: 8,
    fontWeight: '600',
    flex: 1,
  },
  monthText: {
    marginLeft: 'auto',
  },
  noBudgetText: {
    textAlign: 'center',
    marginVertical: 16,
  },
  setBudgetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 8,
  },
  setBudgetButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 6,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  budgetInfo: {
    flex: 1,
  },
  budgetLabel: {
    marginBottom: 4,
  },
  budgetAmount: {
    fontWeight: 'bold',
  },
  remainingAmount: {
    fontWeight: 'bold',
    textAlign: 'right',
  },
  progressContainer: {
    marginTop: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
  },
  progressPercentage: {
  },
  progressBarContainer: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBar: {
    height: '100%',
    borderRadius: 6,
  },
  statusText: {
    textAlign: 'center',
    fontWeight: '600',
  },
});

export default BudgetCard;

