
export enum Role {
  CLIENT = 'CLIENT',
  WAITER = 'WAITER',
  CASHIER = 'CASHIER',
  ADMIN = 'ADMIN'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  PREPARING = 'PREPARING',
  DELIVERED = 'DELIVERED',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED'
}

export enum MealType {
  BREAKFAST = 'BREAKFAST',
  LUNCH = 'LUNCH',
  SUPPER = 'SUPPER'
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MealType;
  image: string;
}

export interface OrderItem {
  menuItemId: string;
  quantity: number;
  name: string;
  price: number;
}

export interface Order {
  id: string;
  tableId: number;
  items: OrderItem[];
  status: OrderStatus;
  timestamp: number;
  customerPhone?: string;
  total: number;
  paid: boolean;
}

export interface User {
  email: string;
  role: Role;
}
