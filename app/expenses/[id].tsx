import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ExpenseForm from '../../components/ExpenseForm';
import { useExpenses } from '../../context/ExpenseContext';
import { useTheme } from '../../context/ThemeContext';

// Define expense type
interface Expense {
  id: string;
  title: string;
  amount: number;
  categoryId: string;
  notes?: string;
  createdAt: string;
  _delete?: boolean;
}

export default function ExpenseDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { expenses, editExpense, removeExpense, isLoading } = useExpenses();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [expense, setExpense] = useState<Expense | null>(null);
  
  // Calculate bottom padding to account for safe area
  const bottomPadding = insets.bottom;

  useEffect(() => {
    if (id && expenses.length > 0) {
      const foundExpense = expenses.find((exp: Expense) => exp.id === id);
      if (foundExpense) {
        setExpense(foundExpense);
      } else {
        // Expense not found, go back
        router.back();
      }
    }
  }, [id, expenses]);

  const handleSave = async (expenseData: Expense) => {
    if (expenseData._delete) {
      // Delete the expense
      const success = await removeExpense(expenseData.id);
      if (success) {
        router.replace('/(tabs)');
      }
    } else {
      // Update the expense
      const success = await editExpense(expenseData);
      if (success) {
        router.replace('/(tabs)');
      }
    }
  };

  const handleCancel = () => {
    router.back();
  };

  if (isLoading || !expense) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <>
      <Stack.Screen 
        options={{ 
          title: 'Edit Expense',
          headerShown: true,
          headerStyle: {
            backgroundColor: theme.card,
          },
          headerTintColor: theme.text,
          headerShadowVisible: false,
        }} 
      />
      <SafeAreaView 
        style={[styles.container, { backgroundColor: theme.background }]} 
        edges={['right', 'bottom', 'left']}
      >
        <ExpenseForm
          expense={expense as any}
          onSave={handleSave}
          onCancel={handleCancel}
          bottomPadding={bottomPadding}
          theme={theme}
        />
      </SafeAreaView>
    </>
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
}); 