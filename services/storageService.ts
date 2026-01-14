
import { Order, MenuItem, OrderStatus } from '../types';
import { INITIAL_MENU } from '../constants';

const KEYS = {
  ORDERS: 'luxestay_orders',
  MENU: 'luxestay_menu',
};

export const storageService = {
  getOrders: (): Order[] => {
    const data = localStorage.getItem(KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
  },

  saveOrder: (order: Order) => {
    const orders = storageService.getOrders();
    orders.push(order);
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(orders));
  },

  updateOrderStatus: (orderId: string, status: OrderStatus) => {
    const orders = storageService.getOrders();
    const updated = orders.map(o => o.id === orderId ? { ...o, status } : o);
    localStorage.setItem(KEYS.ORDERS, JSON.stringify(updated));
  },

  getMenu: (): MenuItem[] => {
    const data = localStorage.getItem(KEYS.MENU);
    if (!data) {
      localStorage.setItem(KEYS.MENU, JSON.stringify(INITIAL_MENU));
      return INITIAL_MENU;
    }
    return JSON.parse(data);
  },

  addMenuItem: (item: MenuItem) => {
    const menu = storageService.getMenu();
    menu.push(item);
    localStorage.setItem(KEYS.MENU, JSON.stringify(menu));
  },

  clearOrders: () => {
    localStorage.setItem(KEYS.ORDERS, JSON.stringify([]));
  }
};
