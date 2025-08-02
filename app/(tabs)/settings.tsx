import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import { Alert, Dimensions, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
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
  const { expenses } = useExpenses();
  const { theme, themeMode, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  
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
}); 