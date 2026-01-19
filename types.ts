
export enum MetalType {
  GOLD = 'Gold',
  SILVER = 'Silver',
  PLATINUM = 'Platinum'
}

export enum Purity {
  K18 = '18K',
  K22 = '22K',
  K24 = '24K',
  SILVER_925 = '925 Sterling',
  PLAT_950 = '950 Plat'
}

export enum UserRole {
  OWNER = 'Owner',
  MANAGER = 'Manager',
  STAFF = 'Staff'
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  metal: MetalType;
  purity: Purity;
  grossWeight: number;
  stoneWeight: number;
  netWeight: number;
  stock: number;
  makingChargePerGram: number;
  basePrice: number;
  image?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  totalSpent: number;
  lastVisit: string;
}

export interface SaleItem {
  productId: string;
  name: string;
  metal: MetalType;
  purity: Purity;
  weight: number;
  price: number;
  makingCharge: number;
  tax: number;
  total: number;
}

export interface Sale {
  id: string;
  date: string;
  customerId: string;
  customerName: string;
  items: SaleItem[];
  subtotal: number;
  taxTotal: number;
  discount: number;
  grandTotal: number;
  paymentMethod: 'Cash' | 'Card' | 'UPI';
}
