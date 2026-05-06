import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { getOrder, updateOrder } from '../api/orders';
import { OrderStatus, RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'EditOrder'>;

const STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered'];

const STATUS_COLORS: Record<OrderStatus, string> = {
  Pending: '#f59e0b',
  Processing: '#3b82f6',
  Shipped: '#8b5cf6',
  Delivered: '#10b981',
};

interface DraftItem {
  key: string;
  productName: string;
  quantity: string;
  unitPrice: string;
}

const emptyItem = (): DraftItem => ({
  key: String(Date.now() + Math.random()),
  productName: '',
  quantity: '',
  unitPrice: '',
});

export default function EditOrderScreen({ route, navigation }: Props) {
  const { orderId } = route.params;

  const [customerName, setCustomerName] = useState('');
  const [status, setStatus] = useState<OrderStatus>('Pending');
  const [items, setItems] = useState<DraftItem[]>([emptyItem()]);
  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const loadOrder = useCallback(async () => {
    setLoadingData(true);
    setFetchError(null);
    try {
      const order = await getOrder(orderId);
      setCustomerName(order.customerName);
      setStatus(order.status);
      setItems(
        order.items.length > 0
          ? order.items.map((i) => ({
              key: String(i.id),
              productName: i.productName,
              quantity: String(i.quantity),
              unitPrice: String(i.unitPrice),
            }))
          : [emptyItem()]
      );
    } catch {
      setFetchError('Failed to load order.');
    } finally {
      setLoadingData(false);
    }
  }, [orderId]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const updateItem = (key: string, field: keyof Omit<DraftItem, 'key'>, value: string) => {
    setItems((prev) => prev.map((it) => (it.key === key ? { ...it, [field]: value } : it)));
  };

  const addItem = () => setItems((prev) => [...prev, emptyItem()]);

  const removeItem = (key: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((it) => it.key !== key) : prev));
  };

  const validate = (): string | null => {
    if (!customerName.trim()) return 'Customer name is required.';
    for (const it of items) {
      if (!it.productName.trim()) return 'Every item needs a product name.';
      const qty = Number(it.quantity);
      if (!Number.isInteger(qty) || qty < 1) return 'Quantity must be a whole number ≥ 1.';
      const price = parseFloat(it.unitPrice);
      if (isNaN(price) || price < 0) return 'Unit price must be a valid non-negative number.';
    }
    return null;
  };

  const handleSubmit = async () => {
    const error = validate();
    if (error) {
      Alert.alert('Validation Error', error);
      return;
    }
    setSubmitting(true);
    try {
      await updateOrder(orderId, {
        customerName: customerName.trim(),
        status,
        items: items.map((it) => ({
          productName: it.productName.trim(),
          quantity: Number(it.quantity),
          unitPrice: parseFloat(it.unitPrice),
        })),
      });
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to update order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingData) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  if (fetchError) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{fetchError}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadOrder}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionLabel}>Customer Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Customer name"
          placeholderTextColor="#9ca3af"
          value={customerName}
          onChangeText={setCustomerName}
          autoCorrect={false}
        />

        <Text style={styles.sectionLabel}>Status</Text>
        <View style={styles.statusGrid}>
          {STATUSES.map((s) => {
            const selected = s === status;
            return (
              <TouchableOpacity
                key={s}
                style={[
                  styles.statusChip,
                  selected ? { backgroundColor: STATUS_COLORS[s], borderColor: STATUS_COLORS[s] } : null,
                ]}
                onPress={() => setStatus(s)}
                activeOpacity={0.75}
              >
                <Text style={[styles.statusChipText, selected ? styles.statusChipTextSelected : null]}>
                  {s}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={styles.sectionLabel}>Order Items</Text>

        {items.map((item, index) => (
          <View key={item.key} style={styles.itemCard}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemIndex}>Item {index + 1}</Text>
              {items.length > 1 && (
                <TouchableOpacity
                  onPress={() => removeItem(item.key)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
              )}
            </View>

            <TextInput
              style={styles.input}
              placeholder="Product name"
              placeholderTextColor="#9ca3af"
              value={item.productName}
              onChangeText={(v) => updateItem(item.key, 'productName', v)}
              autoCorrect={false}
            />

            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Quantity"
                placeholderTextColor="#9ca3af"
                value={item.quantity}
                onChangeText={(v) => updateItem(item.key, 'quantity', v)}
                keyboardType="numeric"
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Unit price"
                placeholderTextColor="#9ca3af"
                value={item.unitPrice}
                onChangeText={(v) => updateItem(item.key, 'unitPrice', v)}
                keyboardType="decimal-pad"
              />
            </View>
          </View>
        ))}

        <TouchableOpacity style={styles.addButton} onPress={addItem}>
          <Text style={styles.addButtonText}>+ Add Item</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.saveButton, submitting ? styles.saveButtonDisabled : undefined]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    padding: 16,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 8,
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: '#111827',
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statusChip: {
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  statusChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  statusChipTextSelected: {
    color: '#fff',
  },
  itemCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemIndex: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  removeText: {
    fontSize: 13,
    color: '#ef4444',
    fontWeight: '500',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfInput: {
    flex: 1,
  },
  addButton: {
    borderWidth: 1.5,
    borderColor: '#3b82f6',
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#3b82f6',
    fontSize: 15,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 15,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
});
