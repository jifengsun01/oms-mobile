export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered';

export interface OrderItem {
  id: number;
  orderId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: number;
  customerName: string;
  status: OrderStatus;
  createdAt: string;
  totalAmount: number;
  items: OrderItem[];
}

export type RootStackParamList = {
  OrderList: undefined;
  OrderDetail: { orderId: number };
  CreateOrder: undefined;
  EditOrder: { orderId: number };
};
