import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ExpenseForm from '../../components/ExpenseForm';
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
  id?: string;
  title: string;
  amount: number;
  categoryId: string;
  notes?: string;
  createdAt?: string;
  _delete?: boolean;
}

export default function AddExpenseScreen() {
  const { addExpense } = useExpenses();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [resetFormTrigger, setResetFormTrigger] = React.useState(false);
  
  // Calculate bottom padding to account for tab bar height
  const bottomPadding = 80 + insets.bottom; // Tab bar height + safe area

  const handleSave = async (expenseData: Expense) => {
    const success = await addExpense(expenseData);
    if (success) {
      // Trigger form reset by toggling the resetFormTrigger
      setResetFormTrigger(prev => !prev);
      // Redirect to homepage after saving and force a refresh
      router.replace('/(tabs)');
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['right', 'left', 'top']}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <MaterialIcons name="add-circle" size={getFontSize(28)} color={theme.primary} />
          <Text style={[styles.title, { fontSize: getFontSize(28), color: theme.text }]}>Add Expense</Text>
        </View>
      </View>
      
      <ExpenseForm
        onSave={handleSave}
        onCancel={handleCancel}
        bottomPadding={bottomPadding}
        theme={theme}
        resetForm={resetFormTrigger}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: '4%',
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontWeight: 'bold',
    marginLeft: 8,
  },
}); 