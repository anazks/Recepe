import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Axios from '../Axios/Axios';
import ListItems from '../Component/ListItems';
const { width, height } = Dimensions.get('window');

export default function GroceryInventory() {
  const [itemName, setItemName] = useState('');
  const [itemQuantity, setItemQuantity] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Other');
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [showListItems, setShowListItems] = useState(false);

  const categories = [
    { id: 1, name: 'All' },
    { id: 2, name: 'Fruits' },
    { id: 3, name: 'Vegetables' },
    { id: 4, name: 'Dairy' },
    { id: 5, name: 'Meat' },
    { id: 6, name: 'Bakery' },
    { id: 7, name: 'Spices' },
    { id: 8, name: 'Other' },
  ];

  useEffect(() => {
    const getUserEmail = async () => {
      try {
        const email = await AsyncStorage.getItem('userEmail');
        if (email) {
          setUserEmail(email);
        }
      } catch (error) {
        console.error('Error getting user email:', error);
      }
    };
    
    getUserEmail();
  }, []);
  
  const validateForm = () => {
    if (!itemName.trim()) {
      Alert.alert('Error', 'Please enter item name');
      return false;
    }
    if (!itemQuantity.trim()) {
      Alert.alert('Error', 'Please enter quantity');
      return false;
    }
    if (isNaN(itemQuantity) || parseInt(itemQuantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity (number greater than 0)');
      return false;
    }
    if (!userEmail) {
      Alert.alert('Error', 'User not logged in');
      return false;
    }
    return true;
  };

  const addItem = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const itemData = {
        itemname: itemName.trim(),
        category: selectedCategory === 'All' ? 'Other' : selectedCategory,
        quantity: parseInt(itemQuantity),
        email: userEmail
      };

      console.log('Sending item data:', itemData);

      const response = await Axios.post(`/addItems`, itemData, {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });

      console.log('Add item response:', response.data);

      if (response.status === 200 || response.status === 201) {
        const newItem = {
          id: response.data.item?._id || Date.now().toString(),
          itemname: itemData.itemname,
          category: itemData.category,
          quantity: itemData.quantity,
          email: itemData.email,
          dateAdded: new Date().toLocaleDateString(),
        };

        setItems(prevItems => [...prevItems, newItem]);
        setItemName('');
        setItemQuantity('');
        setSelectedCategory('Other');

        Alert.alert('Success', 'Item added successfully!');
      }
    } catch (error) {
      console.error('Add item error:', error);
      
      let errorMessage = 'Failed to add item. Please try again.';
      
      if (error.response) {
        const status = error.response.status;
        const message = error.response.data?.message || 'Add item failed';

        if (status === 400) {
          errorMessage = 'Invalid data. Please check your input.';
        } else if (status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else {
          errorMessage = message;
        }
      } else if (error.request) {
        errorMessage = 'Network error. Please check your connection.';
      }

      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const removeItem = async (id) => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setItems(items.filter(item => item.id !== id));
            } catch (error) {
              console.error('Remove item error:', error);
              Alert.alert('Error', 'Failed to remove item');
            }
          },
        },
      ]
    );
  };

  const filteredItems = items.filter(item => 
    selectedCategory === 'All' || item.category === selectedCategory
  );

  const CategoryCard = ({ category, isSelected, onPress }) => (
    <TouchableOpacity
      style={[styles.categoryCard, isSelected && styles.categoryCardSelected]}
      onPress={onPress}
    >
      <Text style={[styles.categoryName, isSelected && styles.categoryNameSelected]}>
        {category.name}
      </Text>
    </TouchableOpacity>
  );

  const ItemCard = ({ item }) => (
    <View style={styles.itemCard}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.itemname}</Text>
        <Text style={styles.itemQuantity}>Quantity: {item.quantity}</Text>
        <View style={styles.itemMeta}>
          <Text style={styles.itemCategory}>{item.category}</Text>
          <Text style={styles.itemDate}>Added: {item.dateAdded}</Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => removeItem(item.id)}
      >
        <Text style={styles.removeButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      
      {/* Compact Header */}
      {/* <View style={styles.header}>
        {userEmail ? (
          <View style={styles.userBadge}>
            <View style={styles.userIcon}>
              <Text style={styles.userIconText}>{userEmail.charAt(0).toUpperCase()}</Text>
            </View>
            <Text style={styles.userEmailText}>{userEmail}</Text>
          </View>
        ) : (
          <View style={styles.loginPrompt}>
            <Text style={styles.loginPromptText}>⚠ Please log in to continue</Text>
          </View>
        )}
        
        <TouchableOpacity 
          style={styles.detailToggle}
          onPress={() => setShowListItems(!showListItems)}
        >
          <Text style={styles.detailToggleText}>
            {showListItems ? '◀ Compact' : 'Detailed ▶'}
          </Text>
        </TouchableOpacity>
      </View> */}

      <KeyboardAvoidingView 
        style={styles.flex} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Add Item Card */}
          <View style={styles.addCard}>
            <View style={styles.addCardHeader}>
              <Text style={styles.addCardTitle}>➕ Add Item</Text>
              <View style={styles.addCardBadge}>
                <Text style={styles.addCardBadgeText}>Quick Add</Text>
              </View>
            </View>
            
            <View style={styles.inputGroup}>
              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>ITEM NAME</Text>
                <TextInput
                  style={styles.modernInput}
                  placeholder="e.g., Apples, Milk, Bread"
                  placeholderTextColor="#7f8c8d"
                  value={itemName}
                  onChangeText={setItemName}
                  editable={!isLoading && !!userEmail}
                  returnKeyType="next"
                />
              </View>
              
              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>QUANTITY</Text>
                <TextInput
                  style={styles.modernInput}
                  placeholder="0"
                  placeholderTextColor="#7f8c8d"
                  value={itemQuantity}
                  onChangeText={setItemQuantity}
                  keyboardType="numeric"
                  editable={!isLoading && !!userEmail}
                  returnKeyType="done"
                  onSubmitEditing={addItem}
                />
              </View>
            </View>

            {/* Category Pills */}
            <View style={styles.categorySection}>
              <Text style={styles.categoryTitle}>SELECT CATEGORY</Text>
              <View style={styles.categoryGrid}>
                {categories.filter(cat => cat.name !== 'All').map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryPill,
                      selectedCategory === category.name && styles.categoryPillActive,
                      (!userEmail || isLoading) && styles.categoryPillDisabled
                    ]}
                    onPress={() => setSelectedCategory(category.name)}
                    disabled={!userEmail || isLoading}
                  >
                    <Text style={[
                      styles.categoryPillText,
                      selectedCategory === category.name && styles.categoryPillTextActive,
                    ]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity 
              style={[
                styles.addButton, 
                (!userEmail || isLoading) && styles.addButtonDisabled
              ]} 
              onPress={addItem}
              disabled={!userEmail || isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Text style={styles.addButtonIcon}>+</Text>
                  <Text style={styles.addButtonText}>
                    {userEmail ? 'Add to Inventory' : 'Login Required'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Stats Card */}
          {items.length > 0 && (
            <View style={styles.statsCard}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{items.length}</Text>
                <Text style={styles.statLabel}>Total Items</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {[...new Set(items.map(i => i.category))].length}
                </Text>
                <Text style={styles.statLabel}>Categories</Text>
              </View>
            </View>
          )}

          <ListItems 
            items={items}
            userEmail={userEmail}
          />

          {/* Detailed View */}
          {showListItems && (
            <View style={styles.detailedView}>
              <View style={styles.detailedHeader}>
                <Text style={styles.detailedTitle}>📋 Detailed View</Text>
              </View>
              <ListItems 
                items={items}
                userEmail={userEmail}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff3e0',

  },
  flex: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 30,
  },
  
  // Compact Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#1a1a2e',
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  userBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#4a69ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userIconText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  userEmailText: {
    color: '#a0a0b0',
    fontSize: 13,
    fontWeight: '500',
  },
  loginPrompt: {
    flex: 1,
  },
  loginPromptText: {
    color: '#ff6b6b',
    fontSize: 13,
    fontWeight: '600',
  },
  detailToggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#2a2a3e',
    borderRadius: 6,
  },
  detailToggleText: {
    color: '#4a69ff',
    fontSize: 12,
    fontWeight: '600',
  },

  // Add Card
  addCard: {
    backgroundColor: '#fff3e0',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    // borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  addCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  addCardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'black',
  },
  addCardBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: '#4a69ff',
    borderRadius: 12,
  },
  addCardBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  inputGroup: {
    gap: 16,
    marginBottom: 20,
  },
  inputWrapper: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7f8c8d',
    letterSpacing: 0.5,
  },
  modernInput: {
    // backgroundColor: '#0f0f1e',
    borderWidth: 1,
    borderColor: '#2a2a3e',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: 'black',
  },
  categorySection: {
    marginBottom: 20,
  },
  categoryTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7f8c8d',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#0f0f1e',
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  categoryPillActive: {
    backgroundColor: '#4a69ff',
    borderColor: '#4a69ff',
  },
  categoryPillDisabled: {
    opacity: 0.4,
  },
  categoryPillText: {
    fontSize: 13,
    color: '#a0a0b0',
    fontWeight: '600',
  },
  categoryPillTextActive: {
    color: '#fff',
  },
  addButton: {
    backgroundColor: '#4a69ff',
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addButtonDisabled: {
    backgroundColor: '#2a2a3e',
  },
  addButtonIcon: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Stats Card
  statsCard: {
    flexDirection: 'row',
    backgroundColor: '#1a1a2e',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2a2a3e',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4a69ff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#7f8c8d',
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#2a2a3e',
    marginHorizontal: 20,
  },

  // Detailed View
  detailedView: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  detailedHeader: {
    backgroundColor: '#1a1a2e',
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: '#2a2a3e',
  },
  detailedTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },

  // Legacy styles for compatibility
  filterSection: {
    marginHorizontal: 20,
    marginBottom: 10,
  },
  filterLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 10,
  },
  categoriesList: {
    marginBottom: 10,
  },
  categoryCard: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 10,
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2a2a3e',
    minWidth: 70,
    alignItems: 'center',
  },
  categoryCardSelected: {
    backgroundColor: '#4a69ff',
    borderColor: '#4a69ff',
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#a0a0b0',
  },
  categoryNameSelected: {
    color: '#fff',
  },
  itemsSection: {
    marginHorizontal: 20,
    minHeight: 200,
  },
  itemCount: {
    fontSize: 16,
    fontWeight: 'normal',
    color: '#7f8c8d',
  },
  itemsList: {
    paddingBottom: 20,
  },
  itemCard: {
    backgroundColor: '#1a1a2e',
    marginBottom: 10,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2a2a3e',
    minHeight: 80,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 14,
    color: '#a0a0b0',
    marginBottom: 8,
  },
  itemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemCategory: {
    fontSize: 12,
    color: '#4a69ff',
    fontWeight: '600',
    backgroundColor: '#1a1f3a',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  itemDate: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  removeButton: {
    backgroundColor: '#ff6b6b',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    minHeight: 120,
  },
  emptyStateText: {
    fontSize: 18,
    color: '#7f8c8d',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#5a5a6a',
    textAlign: 'center',
  },
  summarySection: {
    backgroundColor: '#1a1f3a',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2a3a5a',
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4a69ff',
    marginBottom: 5,
  },
  summaryText: {
    fontSize: 14,
    color: '#a0a0b0',
  },
  listItemsContainer: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
});