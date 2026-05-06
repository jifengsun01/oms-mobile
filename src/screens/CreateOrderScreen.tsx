import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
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
import { createOrder } from '../api/orders';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateOrder'>;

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

export default function CreateOrderScreen({ navigation }: Props) {
  const [customerName, setCustomerName] = useState('');
  const [items, setItems] = useState<DraftItem[]>([emptyItem()]);
  const [submitting, setSubmitting] = useState(false);

  const updateItem = (key: string, field: keyof Omit<DraftItem, 'key'>, value: string) => {
    setItems((prev) =>
      prev.map((it) => (it.key === key ? { ...it, [field]: value } : it))
    );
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
      await createOrder({
        customerName: customerName.trim(),
        items: items.map((it) => ({
          productName: it.productName.trim(),
          quantity: Number(it.quantity),
          unitPrice: parseFloat(it.unitPrice),
        })),
      });
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to create order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionLabel}>Customer</Text>
        <TextInput
          style={styles.input}
          placeholder="Customer name"
          placeholderTextColor="#9ca3af"
          value={customerName}
          onChangeText={setCustomerName}
          autoCorrect={false}
        />

        <Text style={styles.sectionLabel}>Order Items</Text>

        {items.map((item, index) => (
          <View key={item.key} style={styles.itemCard}>
            <View style={styles.itemHeader}>
              <Text style={styles.itemIndex}>Item {index + 1}</Text>
              {items.length > 1 && (
                <TouchableOpacity onPress={() => removeItem(item.key)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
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
          style={[styles.submitButton, submitting ? styles.submitButtonDisabled : undefined]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>Create Order</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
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
  submitButton: {
    backgroundColor: '#3b82f6',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
