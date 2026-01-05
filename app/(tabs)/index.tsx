import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import BudgetCard from '../../components/BudgetCard';
import ExpenseItem from '../../components/ExpenseItem';
import ExpenseSummary from '../../components/ExpenseSummary';
import { useExpenses } from '../../context/ExpenseContext';
import { useTheme } from '../../context/ThemeContext';

// Get screen dimensions for responsive sizing
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Calculate responsive sizes
const getFontSize = (baseSize: number): number => {
  const scaleFactor = Math.min(screenWidth, screenHeight) / 400; // Base scale on 400px
  return Math.max(baseSize * scaleFactor, baseSize * 0.8); // Don't go below 80% of base size
};

// Define expense type
interface Expense {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  notes?: string;
  createdAt: string;
}

export default function DashboardScreen() {
  const { expenses, isLoading } = useExpenses();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  // Get the most recent 5 expenses
  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const handleExpensePress = (expense: Expense) => {
    // Using string literal for dynamic route
    router.push(`/expenses/${expense.id}` as any);
  };

  const handleAddPress = () => {
    router.push('/add');
  };

  // Calculate bottom padding to account for tab bar height
  const bottomPadding = 80 + insets.bottom; // Tab bar height + safe area

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['right', 'left', 'top']}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPadding }}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { fontSize: getFontSize(28), color: theme.text }]}>Expense Tracker</Text>
        </View>

        <ExpenseSummary />

        <BudgetCard onPress={() => router.push('/settings')} />

        <View style={styles.recentExpensesContainer}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { fontSize: getFontSize(18), color: theme.text }]}>Recent Expenses</Text>
            <TouchableOpacity 
              style={styles.viewAllButton}
              onPress={() => router.push('/expenses')}
            >
              <Text style={[styles.viewAllText, { fontSize: getFontSize(14), color: theme.primary }]}>View All</Text>
              <MaterialIcons name="chevron-right" size={getFontSize(18)} color={theme.primary} />
            </TouchableOpacity>
          </View>
          
          {recentExpenses.length > 0 ? (
            recentExpenses.map(expense => (
              <ExpenseItem 
                key={expense.id} 
                expense={expense} 
                onPress={handleExpensePress}
              />
            ))
          ) : (
            <View style={[styles.emptyState, { backgroundColor: theme.card }]}>
              <MaterialIcons name="receipt-long" size={getFontSize(64)} color={theme.border} />
              <Text style={[styles.emptyStateText, { fontSize: getFontSize(16), color: theme.subText }]}>
                No expenses yet. Add your first expense.
              </Text>
              <TouchableOpacity 
                style={[styles.addButton, { backgroundColor: theme.primary }]}
                onPress={handleAddPress}
              >
                <MaterialIcons name="add" size={getFontSize(20)} color="white" />
                <Text style={[styles.addButtonText, { fontSize: getFontSize(16) }]}>Add Expense</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: '4%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontWeight: 'bold',
    textAlign: 'center',
  },
  recentExpensesContainer: {
    marginTop: '2%',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: '4%',
    marginBottom: 8,
  },
  sectionTitle: {
    fontWeight: '600',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8%',
    borderRadius: 16,
    margin: '4%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyStateText: {
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 20,
  },
  addButton: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 8,
  },
});
