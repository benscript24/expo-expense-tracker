import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

// Create the theme context
const ThemeContext = createContext();

// Theme values
export const themes = {
  light: {
    name: 'light',
    background: '#F8F8F8',
    card: '#FFFFFF',
    text: '#1A1A1A',
    subText: '#666666',
    primary: '#6C5CE7',
    border: '#EEEEEE',
    shadow: '#000000',
    success: '#4CAF50',
    danger: '#FF3B30',
    warning: '#FFC107',
    info: '#2196F3',
  },
  dark: {
    name: 'dark',
    background: '#121212',
    card: '#1E1E1E',
    text: '#FFFFFF',
    subText: '#AAAAAA',
    primary: '#8F85FF',
    border: '#333333',
    shadow: '#000000',
    success: '#4CAF50',
    danger: '#FF453A',
    warning: '#FFD60A',
    info: '#0A84FF',
  }
};

// Theme provider component
export const ThemeProvider = ({ children }) => {
  const deviceTheme = useColorScheme();
  const [theme, setTheme] = useState(themes.light);
  const [currentThemeMode, setCurrentThemeMode] = useState('light');
  const [isLoading, setIsLoading] = useState(true);

  // Load theme from AsyncStorage on app start
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('themeMode');
        if (savedTheme) {
          setCurrentThemeMode(savedTheme);
          setTheme(savedTheme === 'dark' ? themes.dark : themes.light);
        } else {
          // Use device theme if no saved theme
          const systemTheme = deviceTheme || 'light';
          setCurrentThemeMode(systemTheme);
          setTheme(systemTheme === 'dark' ? themes.dark : themes.light);
        }
      } catch (error) {
        console.error('Error loading theme:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadTheme();
  }, [deviceTheme]);

  // Toggle between light and dark theme
  const toggleTheme = async () => {
    const newThemeMode = currentThemeMode === 'light' ? 'dark' : 'light';
    setCurrentThemeMode(newThemeMode);
    setTheme(newThemeMode === 'dark' ? themes.dark : themes.light);
    
    try {
      await AsyncStorage.setItem('themeMode', newThemeMode);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  // Set a specific theme mode
  const setThemeMode = async (mode) => {
    if (mode === 'light' || mode === 'dark') {
      setCurrentThemeMode(mode);
      setTheme(mode === 'dark' ? themes.dark : themes.light);
      
      try {
        await AsyncStorage.setItem('themeMode', mode);
      } catch (error) {
        console.error('Error saving theme:', error);
      }
    }
  };

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      themeMode: currentThemeMode, 
      toggleTheme, 
      setThemeMode, 
      isLoading 
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use the theme context
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}; 