import { Order } from '../types';
import apiClient from './client';

export const getOrders = async (): Promise<Order[]> => {
  const response = await apiClient.get<Order[]>('/api/orders');
  return response.data;
};

export const getOrder = async (id: number): Promise<Order> => {
  const response = await apiClient.get<Order>(`/api/orders/${id}`);
  return response.data;
};

export const createOrder = async (payload: {
  customerName: string;
  items: { productName: string; quantity: number; unitPrice: number }[];
}): Promise<Order> => {
  const response = await apiClient.post<Order>('/api/orders', payload);
  return response.data;
};

export const updateOrder = async (
  id: number,
  payload: {
    customerName: string;
    status: string;
    items: { productName: string; quantity: number; unitPrice: number }[];
  }
): Promise<Order> => {
  const response = await apiClient.put<Order>(`/api/orders/${id}`, payload);
  return response.data;
};

export const deleteOrder = async (id: number): Promise<void> => {
  await apiClient.delete(`/api/orders/${id}`);
};
