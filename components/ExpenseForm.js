import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useExpenses } from '../context/ExpenseContext';
import { useTheme } from '../context/ThemeContext';

const ExpenseForm = ({ expense = null, onSave, onCancel, bottomPadding = 0, theme: propTheme, resetForm = false }) => {
  const { categories } = useExpenses();
  const { theme: contextTheme } = useTheme();
  const theme = propTheme || contextTheme; // Use provided theme or get from context
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  // Reset form function
  const resetFormFields = () => {
    setTitle('');
    setAmount('');
    if (categories.length > 0) {
      setCategoryId(categories[0].id);
    } else {
      setCategoryId('');
    }
    setNotes('');
    setErrors({});
  };

  // If editing an existing expense, populate the form
  useEffect(() => {
    if (expense) {
      setTitle(expense.title);
      setAmount(expense.amount.toString());
      setCategoryId(expense.categoryId);
      setNotes(expense.notes || '');
    } else if (categories.length > 0) {
      // Default to first category for new expenses
      setCategoryId(categories[0].id);
    }
  }, [expense, categories]);
  
  // Reset form when resetForm prop changes
  useEffect(() => {
    if (resetForm && !expense) {
      resetFormFields();
    }
  }, [resetForm]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!amount) {
      newErrors.amount = 'Amount is required';
    } else if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      newErrors.amount = 'Amount must be a positive number';
    }
    
    if (!categoryId) {
      newErrors.categoryId = 'Category is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (validateForm()) {
      const expenseData = {
        title: title.trim(),
        amount: parseFloat(amount),
        categoryId,
        notes: notes.trim(),
      };
      
      if (expense) {
        // If editing, keep the ID
        expenseData.id = expense.id;
        expenseData.createdAt = expense.createdAt;
      }
      
      // Save and reset form if not editing
      onSave(expenseData);
      
      if (!expense) {
        resetFormFields();
      }
    }
  };

  const handleDelete = () => {
    if (!expense) return;
    
    Alert.alert(
      'Delete Expense',
      'Are you sure you want to delete this expense?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => onSave({ ...expense, _delete: true })
        }
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPadding }}
      >
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.text }]}>Title</Text>
          <View style={[styles.inputContainer, errors.title && styles.inputError, { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F9F9F9', borderColor: theme.border }]}>
            <MaterialIcons name="short-text" size={22} color={theme.primary} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              value={title}
              onChangeText={setTitle}
              placeholder="What did you spend on?"
              placeholderTextColor={theme.subText}
            />
          </View>
          {errors.title && <Text style={[styles.errorText, { color: theme.danger }]}>{errors.title}</Text>}
        </View>
        
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.text }]}>Amount (₱)</Text>
          <View style={[styles.inputContainer, errors.amount && styles.inputError, { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F9F9F9', borderColor: theme.border }]}>
            <MaterialIcons name="attach-money" size={22} color={theme.primary} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: theme.text }]}
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              placeholderTextColor={theme.subText}
              keyboardType="decimal-pad"
            />
          </View>
          {errors.amount && <Text style={[styles.errorText, { color: theme.danger }]}>{errors.amount}</Text>}
        </View>
        
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.text }]}>Category</Text>
          <View style={styles.categoriesWrapper}>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesContainer}
            >
              {categories.map(category => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryButton,
                    { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F5F5F5' },
                    categoryId === category.id && [styles.categoryButtonActive, { borderColor: category.color }]
                  ]}
                  onPress={() => setCategoryId(category.id)}
                >
                  <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                    <MaterialIcons name={category.icon} size={18} color="white" />
                  </View>
                  <Text style={[
                    styles.categoryText,
                    { color: categoryId === category.id ? theme.primary : theme.subText }
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          {errors.categoryId && <Text style={[styles.errorText, { color: theme.danger }]}>{errors.categoryId}</Text>}
        </View>
        
        <View style={styles.formGroup}>
          <Text style={[styles.label, { color: theme.text }]}>Notes (Optional)</Text>
          <View style={[styles.inputContainer, styles.textAreaContainer, { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F9F9F9', borderColor: theme.border }]}>
            <MaterialIcons name="note" size={22} color={theme.primary} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.textArea, { color: theme.text }]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add any additional details..."
              placeholderTextColor={theme.subText}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>
        
        <View style={styles.buttonContainer}>
          {expense && (
            <TouchableOpacity 
              style={[styles.button, styles.deleteButton, { backgroundColor: theme.danger }]} 
              onPress={handleDelete}
            >
              <MaterialIcons name="delete" size={20} color="white" />
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={[styles.button, styles.cancelButton, { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F5F5F5', borderColor: theme.border }]} 
            onPress={onCancel}
          >
            <Text style={[styles.cancelButtonText, { color: theme.subText }]}>Cancel</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.button, styles.saveButton, { backgroundColor: theme.primary }]} 
            onPress={handleSave}
          >
            <MaterialIcons name="check" size={20} color="white" />
            <Text style={styles.buttonText}>
              {expense ? 'Update' : 'Save'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formGroup: {
    marginBottom: 20,
    paddingHorizontal: '4%',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  inputError: {
    borderColor: '#FF3B30',
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 8,
  },
  textAreaContainer: {
    alignItems: 'flex-start',
    paddingTop: 12,
  },
  textArea: {
    height: 100,
  },
  categoriesWrapper: {
    marginBottom: 8,
  },
  categoriesContainer: {
    paddingVertical: 8,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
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
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: '4%',
    marginTop: 20,
    marginBottom: 20,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    flex: 1,
    marginHorizontal: 5,
  },
  deleteButton: {
    flex: 0.8,
  },
  cancelButton: {
    borderWidth: 1,
  },
  saveButton: {
    flex: 1.2,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
    marginLeft: 6,
  },
  cancelButtonText: {
    fontWeight: '600',
    fontSize: 16,
  },
  errorText: {
    fontSize: 14,
    marginTop: 4,
  },
});

export default ExpenseForm; 