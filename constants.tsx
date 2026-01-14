
import { MealType, MenuItem } from './types';

export const INITIAL_MENU: MenuItem[] = [
  {
    id: 'm1',
    name: 'Classic Eggs Benedict',
    description: 'Poached eggs, hollandaise sauce, smoked ham on English muffin.',
    price: 850,
    category: MealType.BREAKFAST,
    image: 'https://picsum.photos/seed/eggs/400/300'
  },
  {
    id: 'm2',
    name: 'Grilled Salmon Steak',
    description: 'Fresh Atlantic salmon served with asparagus and lemon butter.',
    price: 1800,
    category: MealType.LUNCH,
    image: 'https://picsum.photos/seed/salmon/400/300'
  },
  {
    id: 'm3',
    name: 'Aged Ribeye Roast',
    description: '28-day dry-aged beef with garlic mash and red wine jus.',
    price: 2400,
    category: MealType.SUPPER,
    image: 'https://picsum.photos/seed/steak/400/300'
  }
];

export const AUTH_CONFIG = {
  WAITER: { email: 'admin@waiters.com', password: '@waiters2025' },
  CASHIER: { email: 'admin@door@gmail.com', password: '@door2025' },
  ADMIN: { email: 'super@luxestay.com', password: 'admin' }
};

export const DARAJA_CONFIG = {
  CONSUMER_KEY: 'FBGGq2NsAGEmdlEYPE8I6m7NvYtcSWDgPc55Z6czvdXq5FgA',
  CONSUMER_SECRET: 'CuLTndXN9W3xWUIQ3lHvuVAhfKz1GNyAv9OnS2WnibsSbBUMcGpRLsbRgTgPoEMo'
};
