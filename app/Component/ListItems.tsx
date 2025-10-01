import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Axios from '../Axios/Axios';
// Define the Item interface
interface Item {
  _id: string;
  itemname: string;
  category: string;
  quantity: number;
  email: string;
  __v: number;
}

interface ListItemsProps {
  items?: Item[];
  userEmail?: string;
  onItemUpdate?: () => void;
}

export default function ListItems({ items: propItems, userEmail: propUserEmail, onItemUpdate }: ListItemsProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const API_BASE_URL = 'http://localhost:3000/api';

  const fetchItems = async (): Promise<void> => {
    try {
      setError(null);

      // Get email from props or AsyncStorage
      let email = propUserEmail;
      if (!email) {
        email = await AsyncStorage.getItem('userEmail');
      }

      if (!email) {
        throw new Error("No email found. Please log in again.");
      }

      console.log('Fetching items for email:', email);

      // Call the API using Axios
      const response = await Axios.post(
        `/getMyItems`,
        { email },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 10000,
        }
      );

      console.log('API Response:', response.data);

      if (response.data.success) {
        setItems(response.data.data || []);
      } else {
        throw new Error(response.data.message || "Failed to fetch items");
      }
    } catch (error) {
      console.error("Error fetching items:", error);
      if (axios.isAxiosError(error)) {
        if (error.response) {
          setError(error.response.data?.message || error.response.statusText || "Server error");
        } else if (error.request) {
          setError("Network error. Please check your connection.");
        } else {
          setError(error.message || "Something went wrong");
        }
      } else if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("An unknown error occurred");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    // If items are passed as props, use them
    if (propItems && propItems.length > 0) {
      setItems(propItems);
      setLoading(false);
    } else {
      // Otherwise fetch from API
      fetchItems();
    }
  }, [propItems]);

  const handleRetry = () => {
    setLoading(true);
    fetchItems();
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchItems();
    if (onItemUpdate) {
      onItemUpdate();
    }
  };

  const handleItemPress = (item: Item) => {
    Alert.alert(
      'Item Details',
      `Name: ${item.itemname}\nCategory: ${item.category}\nQuantity: ${item.quantity}`,
      [{ text: 'OK' }]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff8c00" />
        <Text style={styles.loadingText}>Loading items...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Items</Text>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRetry}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!error && (
        <ScrollView
          style={styles.scrollView}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#ff8c00']}
              tintColor="#ff8c00"
            />
          }
        >
          {items.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No items found</Text>
              <Text style={styles.emptySubtext}>
                Start adding some items to your inventory!
              </Text>
            </View>
          ) : (
            <View style={styles.itemsContainer}>
              {items.map((item, index) => (
                <TouchableOpacity
                  key={item._id || index.toString()}
                  style={[
                    styles.itemCard,
                    index % 2 === 0 ? styles.itemCardEven : styles.itemCardOdd
                  ]}
                  onPress={() => handleItemPress(item)}
                >
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemName}>{item.itemname}</Text>
                    <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                  </View>
                  <View style={styles.itemFooter}>
                    <Text style={styles.itemCategory}>{item.category}</Text>
                    <Text style={styles.itemId}>ID: {item._id?.substring(0, 8)}...</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {/* Summary */}
      {items.length > 0 && !error && (
        <View style={styles.summaryContainer}>
          <Text style={styles.summaryText}>
            Total Items: {items.length}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 10,
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    backgroundColor: '#ffebee',
    padding: 16,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
    marginBottom: 16,
  },
  errorText: {
    color: '#c62828',
    fontSize: 14,
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: '#2196f3',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  retryButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  itemsContainer: {
    paddingBottom: 16,
  },
  itemCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  itemCardEven: {
    backgroundColor: 'white',
  },
  itemCardOdd: {
    backgroundColor: '#fafafa',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  itemQuantity: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ff8c00',
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemCategory: {
    fontSize: 14,
    color: '#666',
    backgroundColor: '#fff3e0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontWeight: '500',
  },
  itemId: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'monospace',
  },
  summaryContainer: {
    backgroundColor: '#fff3e0',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ffd699',
    marginTop: 16,
  },
  summaryText: {
    fontSize: 14,
    color: '#b8860b',
    fontWeight: '600',
    textAlign: 'center',
  },
});