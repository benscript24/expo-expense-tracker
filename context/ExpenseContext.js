import React, { createContext, useContext, useEffect, useState } from 'react';
import { deleteExpense, getCategories, getExpenses, saveExpense, updateExpense } from '../utils/storage';

const ExpenseContext = createContext();

export const useExpenses = () => useContext(ExpenseContext);

export const ExpenseProvider = ({ children }) => {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load expenses and categories on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        const storedExpenses = await getExpenses();
        const storedCategories = await getCategories();
        
        setExpenses(storedExpenses);
        setCategories(storedCategories);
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

  const value = {
    expenses,
    categories,
    isLoading,
    error,
    addExpense,
    editExpense,
    removeExpense,
    getTotalExpenses,
    getExpensesByCategory,
    getCategoryById,
  };

  return (
    <ExpenseContext.Provider value={value}>
      {children}
    </ExpenseContext.Provider>
  );
}; 