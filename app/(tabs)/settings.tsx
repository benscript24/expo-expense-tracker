import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import { Alert, Dimensions, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useExpenses } from '../../context/ExpenseContext';
import { useTheme } from '../../context/ThemeContext';

// Get screen dimensions for responsive sizing
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Calculate responsive sizes
const getFontSize = (baseSize: number): number => {
  const scaleFactor = Math.min(screenWidth, screenHeight) / 400; // Base scale on 400px
  return Math.max(baseSize * scaleFactor, baseSize * 0.8); // Don't go below 80% of base size
};

export default function SettingsScreen() {
  const { expenses, budget, setMonthlyBudget, removeMonthlyBudget, getCurrentMonthExpenses, getRemainingBudget } = useExpenses();
  const { theme, themeMode, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const [budgetModalVisible, setBudgetModalVisible] = useState(false);
  const [budgetAmount, setBudgetAmount] = useState('');
  
  // Calculate bottom padding to account for tab bar height
  const bottomPadding = 80 + insets.bottom; // Tab bar height + safe area
  
  const clearAllData = async () => {
    Alert.alert(
      'Clear All Data',
      'Are you sure you want to delete all expenses and categories? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete Everything', 
          style: 'destructive',
          onPress: async () => {
            try {
              // Keep the theme setting when clearing data
              const themeSetting = await AsyncStorage.getItem('themeMode');
              await AsyncStorage.clear();
              if (themeSetting) {
                await AsyncStorage.setItem('themeMode', themeSetting);
              }
              Alert.alert('Success', 'All data has been cleared. Please restart the app.');
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('Error', 'Failed to clear data');
            }
          }
        }
      ]
    );
  };
  
  const exportData = () => {
    try {
      const dataStr = JSON.stringify(expenses, null, 2);
      Alert.alert(
        'Export Data',
        'Here is your expense data in JSON format. You can copy this to save it.',
        [
          { text: 'OK' }
        ]
      );
      console.log(dataStr); // In a real app, we would provide a way to share/save this
    } catch (error) {
      console.error('Error exporting data:', error);
      Alert.alert('Error', 'Failed to export data');
    }
  };

  const openBudgetModal = () => {
    if (budget) {
      setBudgetAmount(budget.amount.toString());
    } else {
      setBudgetAmount('');
    }
    setBudgetModalVisible(true);
  };

  const handleSaveBudget = async () => {
    if (!budgetAmount.trim()) {
      Alert.alert('Error', 'Please enter a budget amount');
      return;
    }

    const amount = parseFloat(budgetAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid positive number');
      return;
    }

    const success = await setMonthlyBudget(amount);
    if (success) {
      setBudgetModalVisible(false);
      setBudgetAmount('');
      Alert.alert('Success', 'Budget has been set successfully');
    } else {
      Alert.alert('Error', 'Failed to set budget');
    }
  };

  const handleDeleteBudget = () => {
    Alert.alert(
      'Delete Budget',
      'Are you sure you want to delete the budget for this month?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await removeMonthlyBudget();
            if (success) {
              Alert.alert('Success', 'Budget has been deleted');
            } else {
              Alert.alert('Error', 'Failed to delete budget');
            }
          }
        }
      ]
    );
  };

  const formatCurrency = (amount) => {
    return '₱' + parseFloat(Math.abs(amount)).toFixed(2);
  };
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['right', 'left', 'top']}>
      <ScrollView 
        contentContainerStyle={{ paddingBottom: bottomPadding }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { fontSize: getFontSize(28), color: theme.text }]}>Settings</Text>
        </View>
        
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { fontSize: getFontSize(18), color: theme.text }]}>Appearance</Text>
          
          <View style={styles.settingItem}>
            <MaterialIcons 
              name={themeMode === 'dark' ? 'dark-mode' : 'light-mode'} 
              size={getFontSize(24)} 
              color={theme.primary} 
            />
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { fontSize: getFontSize(16), color: theme.text }]}>
                Dark Mode
              </Text>
              <Text style={[styles.settingDescription, { fontSize: getFontSize(14), color: theme.subText }]}>
                {themeMode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              </Text>
            </View>
            <Switch
              trackColor={{ false: "#767577", true: theme.primary }}
              thumbColor="#ffffff"
              ios_backgroundColor="#3e3e3e"
              onValueChange={toggleTheme}
              value={themeMode === 'dark'}
            />
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { fontSize: getFontSize(18), color: theme.text }]}>Budget Management</Text>
          
          {budget ? (
            <>
              <View style={styles.budgetInfo}>
                <View style={styles.budgetRow}>
                  <Text style={[styles.budgetLabel, { fontSize: getFontSize(14), color: theme.subText }]}>Monthly Budget</Text>
                  <Text style={[styles.budgetValue, { fontSize: getFontSize(18), color: theme.text, fontWeight: '600' }]}>
                    {formatCurrency(budget.amount)}
                  </Text>
                </View>
                <View style={styles.budgetRow}>
                  <Text style={[styles.budgetLabel, { fontSize: getFontSize(14), color: theme.subText }]}>Spent This Month</Text>
                  <Text style={[styles.budgetValue, { fontSize: getFontSize(18), color: theme.text }]}>
                    {formatCurrency(getCurrentMonthExpenses())}
                  </Text>
                </View>
                <View style={styles.budgetRow}>
                  <Text style={[styles.budgetLabel, { fontSize: getFontSize(14), color: theme.subText }]}>Remaining</Text>
                  <Text style={[
                    styles.budgetValue, 
                    { 
                      fontSize: getFontSize(18), 
                      color: getRemainingBudget() >= 0 ? theme.success : theme.danger,
                      fontWeight: '600'
                    }
                  ]}>
                    {formatCurrency(getRemainingBudget())}
                  </Text>
                </View>
              </View>
              
              <TouchableOpacity style={[styles.budgetButton, { backgroundColor: theme.primary }]} onPress={openBudgetModal}>
                <MaterialIcons name="edit" size={getFontSize(20)} color="white" />
                <Text style={[styles.budgetButtonText, { fontSize: getFontSize(16) }]}>Edit Budget</Text>
              </TouchableOpacity>
              
              <TouchableOpacity style={[styles.budgetButton, styles.deleteBudgetButton, { backgroundColor: theme.danger }]} onPress={handleDeleteBudget}>
                <MaterialIcons name="delete" size={getFontSize(20)} color="white" />
                <Text style={[styles.budgetButtonText, { fontSize: getFontSize(16) }]}>Delete Budget</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity style={[styles.budgetButton, { backgroundColor: theme.primary }]} onPress={openBudgetModal}>
              <MaterialIcons name="add" size={getFontSize(20)} color="white" />
              <Text style={[styles.budgetButtonText, { fontSize: getFontSize(16) }]}>Set Monthly Budget</Text>
            </TouchableOpacity>
          )}
        </View>
        
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { fontSize: getFontSize(18), color: theme.text }]}>Data Management</Text>
          
          <TouchableOpacity style={styles.settingItem} onPress={exportData}>
            <MaterialIcons name="file-download" size={getFontSize(24)} color={theme.primary} />
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { fontSize: getFontSize(16), color: theme.text }]}>Export Data</Text>
              <Text style={[styles.settingDescription, { fontSize: getFontSize(14), color: theme.subText }]}>
                Export your expense data in JSON format
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={getFontSize(24)} color={theme.subText} />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.settingItem} onPress={clearAllData}>
            <MaterialIcons name="delete-forever" size={getFontSize(24)} color={theme.danger} />
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { fontSize: getFontSize(16), color: theme.text }]}>Clear All Data</Text>
              <Text style={[styles.settingDescription, { fontSize: getFontSize(14), color: theme.subText }]}>
                Delete all expenses and categories
              </Text>
            </View>
            <MaterialIcons name="chevron-right" size={getFontSize(24)} color={theme.subText} />
          </TouchableOpacity>
        </View>
        
        <View style={[styles.section, { backgroundColor: theme.card }]}>
          <Text style={[styles.sectionTitle, { fontSize: getFontSize(18), color: theme.text }]}>About</Text>
          
          <View style={styles.settingItem}>
            <MaterialIcons name="info" size={getFontSize(24)} color={theme.primary} />
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { fontSize: getFontSize(16), color: theme.text }]}>Version</Text>
              <Text style={[styles.settingDescription, { fontSize: getFontSize(14), color: theme.subText }]}>1.0.0</Text>
            </View>
          </View>
          
          <View style={styles.settingItem}>
            <MaterialIcons name="code" size={getFontSize(24)} color={theme.primary} />
            <View style={styles.settingContent}>
              <Text style={[styles.settingTitle, { fontSize: getFontSize(16), color: theme.text }]}>Developer</Text>
              <Text style={[styles.settingDescription, { fontSize: getFontSize(14), color: theme.subText }]}>Developed by Benjar Sansawi © 2025</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Budget Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={budgetModalVisible}
        onRequestClose={() => setBudgetModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContentContainer}>
            <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { fontSize: getFontSize(20), color: theme.text }]}>
                  {budget ? 'Edit Budget' : 'Set Monthly Budget'}
                </Text>
                <TouchableOpacity onPress={() => setBudgetModalVisible(false)}>
                  <MaterialIcons name="close" size={24} color={theme.subText} />
                </TouchableOpacity>
              </View>

              <View style={styles.modalBody}>
                <Text style={[styles.inputLabel, { fontSize: getFontSize(16), color: theme.text }]}>Budget Amount (₱)</Text>
                <View style={[styles.inputContainer, { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#F9F9F9', borderColor: theme.border }]}>
                  <MaterialIcons name="attach-money" size={22} color={theme.primary} style={styles.inputIcon} />
                  <TextInput
                    style={[styles.input, { fontSize: getFontSize(18), color: theme.text }]}
                    value={budgetAmount}
                    onChangeText={setBudgetAmount}
                    placeholder="0.00"
                    placeholderTextColor={theme.subText}
                    keyboardType="decimal-pad"
                  />
                </View>

                <TouchableOpacity 
                  style={[styles.modalSaveButton, { backgroundColor: theme.primary }]}
                  onPress={handleSaveBudget}
                >
                  <Text style={[styles.modalSaveButtonText, { fontSize: getFontSize(16) }]}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  title: {
    fontWeight: 'bold',
  },
  section: {
    borderRadius: 12,
    margin: '4%',
    marginTop: '2%',
    padding: '4%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  sectionTitle: {
    fontWeight: '600',
    marginBottom: '4%',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingContent: {
    flex: 1,
    marginLeft: 16,
  },
  settingTitle: {
    fontWeight: '500',
  },
  settingDescription: {
    marginTop: 2,
  },
  budgetInfo: {
    marginBottom: 16,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  budgetLabel: {
  },
  budgetValue: {
  },
  budgetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 8,
  },
  deleteBudgetButton: {
    marginTop: 8,
  },
  budgetButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContentContainer: {
    width: '90%',
    maxWidth: 400,
  },
  modalContent: {
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontWeight: 'bold',
  },
  modalBody: {
  },
  inputLabel: {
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
    marginBottom: 20,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 8,
  },
  modalSaveButton: {
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalSaveButtonText: {
    color: 'white',
    fontWeight: '600',
  },
}); 