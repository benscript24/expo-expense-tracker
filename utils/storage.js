import AsyncStorage from '@react-native-async-storage/async-storage';

const EXPENSES_KEY = 'expense_tracker_expenses';
const CATEGORIES_KEY = 'expense_tracker_categories';
const BUDGET_KEY = 'expense_tracker_budget';

// Expense functions
export const saveExpense = async (expense) => {
  try {
    const expenses = await getExpenses();
    expenses.push({
      ...expense,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    });
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(expenses));
    return true;
  } catch (error) {
    console.error('Error saving expense:', error);
    return false;
  }
};

export const getExpenses = async () => {
  try {
    const expenses = await AsyncStorage.getItem(EXPENSES_KEY);
    return expenses ? JSON.parse(expenses) : [];
  } catch (error) {
    console.error('Error getting expenses:', error);
    return [];
  }
};

export const updateExpense = async (updatedExpense) => {
  try {
    const expenses = await getExpenses();
    const updatedExpenses = expenses.map(expense => 
      expense.id === updatedExpense.id ? updatedExpense : expense
    );
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(updatedExpenses));
    return true;
  } catch (error) {
    console.error('Error updating expense:', error);
    return false;
  }
};

export const deleteExpense = async (expenseId) => {
  try {
    const expenses = await getExpenses();
    const filteredExpenses = expenses.filter(expense => expense.id !== expenseId);
    await AsyncStorage.setItem(EXPENSES_KEY, JSON.stringify(filteredExpenses));
    return true;
  } catch (error) {
    console.error('Error deleting expense:', error);
    return false;
  }
};

// Category functions
export const getDefaultCategories = () => {
  return [
    { id: '1', name: 'Food', color: '#FF5733', icon: 'restaurant' },
    { id: '2', name: 'Transportation', color: '#33A8FF', icon: 'directions-car' },
    { id: '3', name: 'Housing', color: '#33FF57', icon: 'home' },
    { id: '4', name: 'Entertainment', color: '#D433FF', icon: 'movie' },
    { id: '5', name: 'Shopping', color: '#FFD433', icon: 'shopping-cart' },
    { id: '6', name: 'Utilities', color: '#33FFD4', icon: 'lightbulb' },
    { id: '7', name: 'Healthcare', color: '#FF3333', icon: 'medical-services' },
    { id: '8', name: 'Other', color: '#AAAAAA', icon: 'more-horiz' },
  ];
};

export const getCategories = async () => {
  try {
    const categories = await AsyncStorage.getItem(CATEGORIES_KEY);
    if (!categories) {
      const defaultCategories = getDefaultCategories();
      await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(defaultCategories));
      return defaultCategories;
    }
    return JSON.parse(categories);
  } catch (error) {
    console.error('Error getting categories:', error);
    return getDefaultCategories();
  }
};

export const saveCategory = async (category) => {
  try {
    const categories = await getCategories();
    categories.push({
      ...category,
      id: Date.now().toString(),
    });
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
    return true;
  } catch (error) {
    console.error('Error saving category:', error);
    return false;
  }
};

export const updateCategory = async (updatedCategory) => {
  try {
    const categories = await getCategories();
    const updatedCategories = categories.map(category => 
      category.id === updatedCategory.id ? updatedCategory : category
    );
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(updatedCategories));
    return true;
  } catch (error) {
    console.error('Error updating category:', error);
    return false;
  }
};

export const deleteCategory = async (categoryId) => {
  try {
    const categories = await getCategories();
    const filteredCategories = categories.filter(category => category.id !== categoryId);
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(filteredCategories));
    return true;
  } catch (error) {
    console.error('Error deleting category:', error);
    return false;
  }
};

// Budget functions
export const getBudget = async (month) => {
  try {
    const budgets = await AsyncStorage.getItem(BUDGET_KEY);
    if (!budgets) {
      return null;
    }
    const budgetsObj = JSON.parse(budgets);
    return budgetsObj[month] || null;
  } catch (error) {
    console.error('Error getting budget:', error);
    return null;
  }
};

export const getCurrentMonthBudget = async () => {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  return await getBudget(month);
};

export const getAllBudgets = async () => {
  try {
    const budgets = await AsyncStorage.getItem(BUDGET_KEY);
    return budgets ? JSON.parse(budgets) : {};
  } catch (error) {
    console.error('Error getting all budgets:', error);
    return {};
  }
};

export const saveBudget = async (amount, month) => {
  try {
    const budgets = await getAllBudgets();
    const now = new Date().toISOString();
    
    budgets[month] = {
      amount: parseFloat(amount),
      month: month,
      createdAt: budgets[month]?.createdAt || now,
      updatedAt: now,
    };
    
    await AsyncStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
    return true;
  } catch (error) {
    console.error('Error saving budget:', error);
    return false;
  }
};

export const deleteBudget = async (month) => {
  try {
    const budgets = await getAllBudgets();
    delete budgets[month];
    await AsyncStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
    return true;
  } catch (error) {
    console.error('Error deleting budget:', error);
    return false;
  }
}; 