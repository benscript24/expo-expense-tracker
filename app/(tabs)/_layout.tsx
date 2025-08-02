import { useColorScheme } from '@/hooks/useColorScheme';
import { MaterialIcons } from '@expo/vector-icons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';
import { Dimensions, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../context/ThemeContext';

// Get screen dimensions for responsive sizing
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Calculate responsive sizes
const getResponsiveSize = (baseSize: number): number => {
  const scaleFactor = Math.min(screenWidth, screenHeight) / 400; // Base scale on 400px
  return Math.max(baseSize * scaleFactor, baseSize * 0.8); // Don't go below 80% of base size
};

/**
 * You can explore the built-in icon families and icons on the web at https://icons.expo.fyi/
 */
function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={getResponsiveSize(28)} style={{ marginBottom: -3 }} {...props} />;
}

function MaterialTabBarIcon(props: {
  name: React.ComponentProps<typeof MaterialIcons>['name'];
  color: string;
}) {
  return <MaterialIcons size={getResponsiveSize(24)} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  
  // Calculate bottom padding to account for safe area
  const bottomPadding = Math.max(insets.bottom, 10);

  // Calculate responsive tab bar height
  const tabBarHeight = getResponsiveSize(60);
  const addButtonSize = getResponsiveSize(56);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.subText,
        tabBarStyle: {
          height: tabBarHeight + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: getResponsiveSize(8),
          backgroundColor: theme.card,
          borderTopWidth: 0,
          elevation: 10,
          shadowColor: theme.shadow,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: theme.name === 'dark' ? 0.2 : 0.1,
          shadowRadius: 4,
          position: 'absolute',
          zIndex: 999,
        },
        tabBarLabelStyle: {
          fontSize: getResponsiveSize(12),
          paddingBottom: Platform.OS === 'ios' ? 0 : getResponsiveSize(4),
        },
        headerShown: false,
        tabBarItemStyle: {
          paddingTop: getResponsiveSize(6),
        }
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <MaterialTabBarIcon name="home" color={color} />,
        }}
      />
      <Tabs.Screen
        name="expenses"
        options={{
          title: 'Expenses',
          tabBarIcon: ({ color }) => <MaterialTabBarIcon name="receipt-long" color={color} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: '',
          tabBarIcon: ({ color }) => (
            <View style={[styles.addButton, { 
              width: addButtonSize, 
              height: addButtonSize, 
              borderRadius: addButtonSize/2,
              bottom: getResponsiveSize(-2), // Adjust position to be higher up
              marginBottom: 0, // Remove the bottom margin
              backgroundColor: theme.primary,
            }]}>
              <MaterialIcons name="add" size={getResponsiveSize(28)} color="white" />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: 'Categories',
          tabBarIcon: ({ color }) => <MaterialTabBarIcon name="category" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <MaterialTabBarIcon name="settings" color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  addButton: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6C5CE7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    position: 'relative',
  },
});
