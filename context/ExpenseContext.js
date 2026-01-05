import React, { createContext, useContext, useEffect, useState } from 'react';
import { deleteBudget, deleteExpense, getCategories, getCurrentMonthBudget, getExpenses, saveBudget, saveExpense, updateExpense } from '../utils/storage';

const ExpenseContext = createContext();

export const useExpenses = () => useContext(ExpenseContext);

export const ExpenseProvider = ({ children }) => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [budget, setBudget] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load expenses, categories, and budget on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const storedExpenses = await getExpenses();
        const storedCategories = await getCategories();
        const currentBudget = await getCurrentMonthBudget();
        
        setExpenses(storedExpenses);
        setCategories(storedCategories);
        setBudget(currentBudget);
        setError(null);
      } catch (err) {
        setError('Failed to load data');
        console.error('Error loading data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Add a new expense
  const addExpense = async (expense) => {
    try {
      const success = await saveExpense(expense);
      if (success) {
        const updatedExpenses = await getExpenses();
        setExpenses(updatedExpenses);
        return true;
      }
      return false;
    } catch (err) {
      setError('Failed to add expense');
      console.error('Error adding expense:', err);
      return false;
    }
  };

  // Update an existing expense
  const editExpense = async (expense) => {
    try {
      const success = await updateExpense(expense);
      if (success) {
        const updatedExpenses = await getExpenses();
        setExpenses(updatedExpenses);
        return true;
      }
      return false;
    } catch (err) {
      setError('Failed to update expense');
      console.error('Error updating expense:', err);
      return false;
    }
  };

  // Delete an expense
  const removeExpense = async (expenseId) => {
    try {
      const success = await deleteExpense(expenseId);
      if (success) {
        const updatedExpenses = await getExpenses();
        setExpenses(updatedExpenses);
        return true;
      }
      return false;
    } catch (err) {
      setError('Failed to delete expense');
      console.error('Error deleting expense:', err);
      return false;
    }
  };

  // Get total expenses for a specific period
  const getTotalExpenses = (period = 'all') => {
    let filteredExpenses = [...expenses];
    const now = new Date();
    
    if (period === 'day') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      filteredExpenses = expenses.filter(expense => 
        new Date(expense.createdAt) >= new Date(today)
      );
    } else if (period === 'week') {
      const lastWeek = new Date(now);
      lastWeek.setDate(now.getDate() - 7);
      filteredExpenses = expenses.filter(expense => 
        new Date(expense.createdAt) >= lastWeek
      );
    } else if (period === 'month') {
      const lastMonth = new Date(now);
      lastMonth.setMonth(now.getMonth() - 1);
      filteredExpenses = expenses.filter(expense => 
        new Date(expense.createdAt) >= lastMonth
      );
    } else if (period === 'year') {
      const lastYear = new Date(now);
      lastYear.setFullYear(now.getFullYear() - 1);
      filteredExpenses = expenses.filter(expense => 
        new Date(expense.createdAt) >= lastYear
      );
    }
    
    return filteredExpenses.reduce((total, expense) => total + parseFloat(expense.amount), 0);
  };

  // Get expenses grouped by category
  const getExpensesByCategory = (period = 'all') => {
    let filteredExpenses = [...expenses];
    const now = new Date();
    
    if (period === 'day') {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      filteredExpenses = expenses.filter(expense => 
        new Date(expense.createdAt) >= new Date(today)
      );
    } else if (period === 'week') {
      const lastWeek = new Date(now);
      lastWeek.setDate(now.getDate() - 7);
      filteredExpenses = expenses.filter(expense => 
        new Date(expense.createdAt) >= lastWeek
      );
    } else if (period === 'month') {
      const lastMonth = new Date(now);
      lastMonth.setMonth(now.getMonth() - 1);
      filteredExpenses = expenses.filter(expense => 
        new Date(expense.createdAt) >= lastMonth
      );
    } else if (period === 'year') {
      const lastYear = new Date(now);
      lastYear.setFullYear(now.getFullYear() - 1);
      filteredExpenses = expenses.filter(expense => 
        new Date(expense.createdAt) >= lastYear
      );
    }
    
    const expensesByCategory = {};
    
    filteredExpenses.forEach(expense => {
      if (!expensesByCategory[expense.categoryId]) {
        expensesByCategory[expense.categoryId] = 0;
      }
      expensesByCategory[expense.categoryId] += parseFloat(expense.amount);
    });
    
    return expensesByCategory;
  };

  // Get category by ID
  const getCategoryById = (categoryId) => {
    return categories.find(category => category.id === categoryId);
  };

  // Get current month expenses total
  const getCurrentMonthExpenses = () => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const monthExpenses = expenses.filter(expense => {
      const expenseDate = new Date(expense.createdAt);
      return expenseDate >= startOfMonth && expenseDate.getMonth() === now.getMonth() && expenseDate.getFullYear() === now.getFullYear();
    });
    
    return monthExpenses.reduce((total, expense) => total + parseFloat(expense.amount), 0);
  };

  // Set budget for current month
  const setMonthlyBudget = async (amount) => {
    try {
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      
      const success = await saveBudget(amount, month);
      if (success) {
        const updatedBudget = await getCurrentMonthBudget();
        setBudget(updatedBudget);
        return true;
      }
      return false;
    } catch (err) {
      setError('Failed to set budget');
      console.error('Error setting budget:', err);
      return false;
    }
  };

  // Delete current month budget
  const removeMonthlyBudget = async () => {
    try {
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      
      const success = await deleteBudget(month);
      if (success) {
        setBudget(null);
        return true;
      }
      return false;
    } catch (err) {
      setError('Failed to delete budget');
      console.error('Error deleting budget:', err);
      return false;
    }
  };

  // Get remaining budget
  const getRemainingBudget = () => {
    if (!budget) return null;
    const spent = getCurrentMonthExpenses();
    return budget.amount - spent;
  };

  // Get budget percentage used
  const getBudgetPercentage = () => {
    if (!budget) return 0;
    const spent = getCurrentMonthExpenses();
    return Math.min((spent / budget.amount) * 100, 100);
  };

  const value = {
    expenses,
    categories,
    budget,
    isLoading,
    error,
    addExpense,
    editExpense,
    removeExpense,
    getTotalExpenses,
    getExpensesByCategory,
    getCategoryById,
    getCurrentMonthExpenses,
    setMonthlyBudget,
    removeMonthlyBudget,
    getRemainingBudget,
    getBudgetPercentage,
  };

  return (
    <ExpenseContext.Provider value={value}>
      {children}
    </ExpenseContext.Provider>
  );
}; 