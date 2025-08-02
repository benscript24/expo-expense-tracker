import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ExpenseItem from '../../components/ExpenseItem';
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

// Define category type
interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export default function ExpensesScreen() {
  const { expenses, categories, isLoading } = useExpenses();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [searchText, setSearchText] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Calculate bottom padding to account for tab bar height
  const bottomPadding = 80 + insets.bottom; // Tab bar height + safe area

  const handleExpensePress = (expense: Expense) => {
    router.push(`/expenses/${expense.id}` as any);
  };

  // Filter and sort expenses
  const filteredExpenses = expenses.filter(expense => {
    // Filter by search text
    const matchesSearch = expense.title.toLowerCase().includes(searchText.toLowerCase()) ||
      (expense.notes && expense.notes.toLowerCase().includes(searchText.toLowerCase()));
    
    // Filter by category
    const matchesCategory = selectedCategoryId ? expense.categoryId === selectedCategoryId : true;
    
    return matchesSearch && matchesCategory;
  }).sort((a: Expense, b: Expense) => {
    if (sortBy === 'date') {
      return sortOrder === 'desc' 
        ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    } else {
      return sortOrder === 'desc' 
        ? parseFloat(b.amount.toString()) - parseFloat(a.amount.toString())
        : parseFloat(a.amount.toString()) - parseFloat(b.amount.toString());
    }
  });

  const toggleSortOrder = () => {
    setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
  };

  const toggleSortBy = () => {
    setSortBy(sortBy === 'date' ? 'amount' : 'date');
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['right', 'left', 'top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { fontSize: getFontSize(28), color: theme.text }]}>Expenses</Text>
        
        <View style={[styles.searchContainer, { backgroundColor: theme.card }]}>
          <MaterialIcons name="search" size={getFontSize(22)} color={theme.subText} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { fontSize: getFontSize(16), color: theme.text }]}
            placeholder="Search expenses..."
            placeholderTextColor={theme.subText}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText ? (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <MaterialIcons name="clear" size={getFontSize(22)} color={theme.subText} />
            </TouchableOpacity>
          ) : null}
        </View>
        
        <View style={styles.filtersContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          >
            <TouchableOpacity
              style={[
                styles.categoryButton,
                { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F5F5F5' },
                selectedCategoryId === null && [styles.categoryButtonActive, { borderColor: theme.primary }]
              ]}
              onPress={() => setSelectedCategoryId(null)}
            >
              <Text style={[
                styles.categoryText,
                { color: selectedCategoryId === null ? theme.primary : theme.subText },
                { fontSize: getFontSize(14) }
              ]}>All</Text>
            </TouchableOpacity>
            
            {categories.map((category: Category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryButton,
                  { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F5F5F5' },
                  selectedCategoryId === category.id && [styles.categoryButtonActive, { borderColor: category.color }]
                ]}
                onPress={() => setSelectedCategoryId(
                  selectedCategoryId === category.id ? null : category.id
                )}
              >
                <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                  <MaterialIcons name={category.icon} size={getFontSize(16)} color="white" />
                </View>
                <Text style={[
                  styles.categoryText,
                  { color: selectedCategoryId === category.id ? theme.primary : theme.subText },
                  { fontSize: getFontSize(14) }
                ]}>{category.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          
          <View style={styles.sortContainer}>
            <TouchableOpacity 
              style={[styles.sortButton, { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F5F5F5' }]} 
              onPress={toggleSortBy}
            >
              <Text style={[styles.sortButtonText, { fontSize: getFontSize(14), color: theme.primary }]}>
                {sortBy === 'date' ? 'Date' : 'Amount'}
              </Text>
              <MaterialIcons 
                name={sortOrder === 'desc' ? 'arrow-downward' : 'arrow-upward'} 
                size={getFontSize(16)} 
                color={theme.primary} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      {filteredExpenses.length > 0 ? (
        <FlatList
          data={filteredExpenses}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <ExpenseItem expense={item} onPress={handleExpensePress} />
          )}
          contentContainerStyle={[styles.listContent, { paddingBottom: bottomPadding }]}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={[styles.emptyState, { marginBottom: bottomPadding, backgroundColor: theme.card }]}>
          <MaterialIcons name="receipt-long" size={getFontSize(64)} color={theme.border} />
          <Text style={[styles.emptyStateTitle, { fontSize: getFontSize(18), color: theme.text }]}>No expenses found</Text>
          <Text style={[styles.emptyStateText, { fontSize: getFontSize(16), color: theme.subText }]}>
            {searchText || selectedCategoryId 
              ? 'Try changing your search or filters'
              : 'Tap the "+" button to add your first expense'}
          </Text>
          <TouchableOpacity 
            style={[styles.addButton, { backgroundColor: theme.primary }]}
            onPress={() => router.push('/add')}
          >
            <MaterialIcons name="add" size={getFontSize(20)} color="white" />
            <Text style={[styles.addButtonText, { fontSize: getFontSize(16) }]}>Add Expense</Text>
          </TouchableOpacity>
        </View>
      )}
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
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 16,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 8,
  },
  filtersContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoriesContainer: {
    flexDirection: 'row',
    paddingRight: 8,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  categoryButtonActive: {
    borderWidth: 1,
  },
  categoryIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  categoryText: {
    fontWeight: '500',
  },
  sortContainer: {
    flexDirection: 'row',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  sortButtonText: {
    fontWeight: '500',
    marginRight: 4,
  },
  listContent: {
    paddingTop: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8%',
    margin: '4%',
    borderRadius: 16,
  },
  emptyStateTitle: {
    fontWeight: '600',
    marginTop: 16,
  },
  emptyStateText: {
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  addButton: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 8,
  },
}); 