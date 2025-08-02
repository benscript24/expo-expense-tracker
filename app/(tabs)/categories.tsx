import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useExpenses } from '../../context/ExpenseContext';
import { useTheme } from '../../context/ThemeContext';
import { deleteCategory, saveCategory, updateCategory } from '../../utils/storage';

// Get screen dimensions for responsive sizing
const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Calculate responsive sizes
const getFontSize = (baseSize: number): number => {
  const scaleFactor = Math.min(screenWidth, screenHeight) / 400; // Base scale on 400px
  return Math.max(baseSize * scaleFactor, baseSize * 0.8); // Don't go below 80% of base size
};

// Define category type
interface Category {
  id: string;
  name: string;
  color: string;
  icon: MaterialIconName;
}

// Define valid icon names type
type MaterialIconName = React.ComponentProps<typeof MaterialIcons>['name'];

// Available icons for categories
const availableIcons: MaterialIconName[] = [
  'restaurant', 'fastfood', 'local-cafe', 'local-bar',
  'directions-car', 'commute', 'local-taxi', 'directions-bus',
  'home', 'house', 'location-city', 'hotel', 'apartment',
  'movie', 'theaters', 'music-note', 'sports-basketball', 'sports',
  'shopping-cart', 'store', 'local-mall', 'shopping-bag', 'local-grocery-store',
  'lightbulb', 'power', 'wifi', 'phone', 'smartphone',
  'medical-services', 'local-hospital', 'healing', 'fitness-center', 'spa',
  'more-horiz', 'attach-money', 'account-balance', 'school', 'work'
];

// Available colors for categories
const availableColors = [
  '#FF5733', '#33A8FF', '#33FF57', '#D433FF', '#FFD433', 
  '#33FFD4', '#FF3333', '#3366FF', '#FF33A8', '#33FFA8',
  '#A833FF', '#FF8C33', '#33FFEC', '#EC33FF', '#FFEC33',
  '#5733FF', '#33FF8C', '#FF5733', '#33A8FF', '#33FF57'
];

export default function CategoriesScreen() {
  const { categories, isLoading } = useExpenses();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryName, setCategoryName] = useState('');
  const [selectedColor, setSelectedColor] = useState(availableColors[0]);
  const [selectedIcon, setSelectedIcon] = useState<MaterialIconName>(availableIcons[0]);

  const openAddModal = () => {
    setEditingCategory(null);
    setCategoryName('');
    setSelectedColor(availableColors[0]);
    setSelectedIcon(availableIcons[0]);
    setModalVisible(true);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setSelectedColor(category.color);
    setSelectedIcon(category.icon as MaterialIconName);
    setModalVisible(true);
  };

  const handleSaveCategory = async () => {
    if (!categoryName.trim()) {
      Alert.alert('Error', 'Please enter a category name');
      return;
    }

    try {
      if (editingCategory) {
        // Update existing category
        await updateCategory({
          ...editingCategory,
          name: categoryName.trim(),
          color: selectedColor,
          icon: selectedIcon,
        });
      } else {
        // Create new category
        await saveCategory({
          name: categoryName.trim(),
          color: selectedColor,
          icon: selectedIcon,
        } as Category);
      }

      // Close modal and refresh data
      setModalVisible(false);
      // Force refresh by reloading the app
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (error) {
      console.error('Error saving category:', error);
      Alert.alert('Error', 'Failed to save category');
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    Alert.alert(
      'Delete Category',
      'Are you sure you want to delete this category? Any expenses in this category will be uncategorized.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCategory(category.id);
              // Force refresh by reloading the app
              setTimeout(() => {
                window.location.reload();
              }, 500);
            } catch (error) {
              console.error('Error deleting category:', error);
              Alert.alert('Error', 'Failed to delete category');
            }
          }
        }
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  // Calculate bottom padding to account for tab bar height
  const bottomPadding = 80 + insets.bottom; // Tab bar height + safe area

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['right', 'left', 'top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { fontSize: getFontSize(28), color: theme.text }]}>Categories</Text>
        <TouchableOpacity style={[styles.addButton, { backgroundColor: theme.primary }]} onPress={openAddModal}>
          <MaterialIcons name="add" size={getFontSize(24)} color="white" />
          <Text style={[styles.addButtonText, { fontSize: getFontSize(16) }]}>Add Category</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={categories}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.categoryItem, { backgroundColor: theme.card }]}
            onPress={() => openEditModal(item)}
          >
            <View style={[styles.categoryIcon, { backgroundColor: item.color }]}>
              <MaterialIcons name={item.icon} size={getFontSize(24)} color="white" />
            </View>
            <Text style={[styles.categoryName, { fontSize: getFontSize(18), color: theme.text }]}>{item.name}</Text>
            <TouchableOpacity 
              style={styles.deleteButton}
              onPress={() => handleDeleteCategory(item)}
            >
              <MaterialIcons name="delete" size={getFontSize(24)} color={theme.danger} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        contentContainerStyle={[styles.listContent, { paddingBottom: bottomPadding }]}
      />

      {/* Category Edit Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.text }]}>
                {editingCategory ? 'Edit Category' : 'Add Category'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialIcons name="close" size={24} color={theme.subText} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScrollView}>
              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Name</Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#f9f9f9',
                    borderColor: theme.border,
                    color: theme.text
                  }]}
                  value={categoryName}
                  onChangeText={setCategoryName}
                  placeholder="Category name"
                  placeholderTextColor={theme.subText}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Icon</Text>
                <FlatList
                  data={availableIcons}
                  keyExtractor={item => item}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.iconButton,
                        { backgroundColor: theme.name === 'dark' ? '#2A2A2A' : '#f0f0f0' },
                        selectedIcon === item && [styles.selectedIconButton, { backgroundColor: theme.primary }]
                      ]}
                      onPress={() => setSelectedIcon(item)}
                    >
                      <MaterialIcons 
                        name={item} 
                        size={24} 
                        color={selectedIcon === item ? 'white' : theme.subText} 
                      />
                    </TouchableOpacity>
                  )}
                  numColumns={5}
                  scrollEnabled={false}
                  contentContainerStyle={styles.iconsContainer}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { color: theme.text }]}>Color</Text>
                <FlatList
                  data={availableColors}
                  keyExtractor={item => item}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.colorButton,
                        { backgroundColor: item },
                        selectedColor === item && [styles.selectedColorButton, { borderColor: theme.text }]
                      ]}
                      onPress={() => setSelectedColor(item)}
                    />
                  )}
                  numColumns={5}
                  scrollEnabled={false}
                  contentContainerStyle={styles.colorsContainer}
                />
              </View>

              <TouchableOpacity 
                style={[styles.saveButton, { backgroundColor: theme.primary }]}
                onPress={handleSaveCategory}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontWeight: 'bold',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addButtonText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 4,
  },
  listContent: {
    padding: 16,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  categoryIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  categoryName: {
    flex: 1,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '90%',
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
    maxHeight: '80%',
  },
  modalScrollView: {
    maxHeight: screenHeight * 0.7,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  iconsContainer: {
    marginBottom: 10,
  },
  iconButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    margin: 5,
  },
  selectedIconButton: {
  },
  colorsContainer: {
    marginBottom: 10,
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    margin: 5,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedColorButton: {
    borderWidth: 3,
  },
  saveButton: {
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
}); 