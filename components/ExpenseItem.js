import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useExpenses } from '../context/ExpenseContext';
import { useTheme } from '../context/ThemeContext';

const { width: screenWidth } = Dimensions.get('window');

const ExpenseItem = ({ expense, onPress }) => {
  const { getCategoryById } = useExpenses();
  const { theme } = useTheme();
  const category = getCategoryById(expense.categoryId);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const iconSize = screenWidth < 360 ? 18 : 22;
  const fontSize = {
    title: screenWidth < 360 ? 14 : 16,
    category: screenWidth < 360 ? 12 : 13,
    amount: screenWidth < 360 ? 14 : 16,
    date: screenWidth < 360 ? 10 : 12,
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: theme.card }]}
      onPress={() => onPress(expense)}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        <View style={[styles.categoryIcon, { backgroundColor: category?.color || theme.subText }]}>
          <MaterialIcons
            name={category?.icon || 'attach-money'}
            size={iconSize}
            color="white"
          />
        </View>
        <View style={styles.details}>
          <Text
            style={[styles.title, { fontSize: fontSize.title, color: theme.text }]}
            numberOfLines={1}
          >
            {expense.title}
          </Text>
          <Text style={[styles.category, { fontSize: fontSize.category, color: theme.subText }]}>
            {category?.name || 'Uncategorized'}
          </Text>
        </View>
        <View style={styles.amountContainer}>
          <Text style={[styles.amount, { fontSize: fontSize.amount, color: theme.text }]}>
            ₱{parseFloat(expense.amount).toFixed(2)}
          </Text>
          <Text style={[styles.date, { fontSize: fontSize.date, color: theme.subText }]}>
            {formatDate(expense.createdAt)}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    marginVertical: 6,
    marginHorizontal: '3%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
    overflow: 'hidden',
    width: '94%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: '4%',
  },
  categoryIcon: {
    width: screenWidth * 0.1,
    height: screenWidth * 0.1,
    minWidth: 32,
    minHeight: 32,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  details: {
    flex: 1,
  },
  title: {
    fontWeight: '600',
    marginBottom: 4,
  },
  category: {
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontWeight: '700',
  },
  date: {
    marginTop: 4,
  },
});

export default ExpenseItem; 