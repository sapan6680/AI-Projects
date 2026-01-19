
import React from 'react';
import { Product, MetalType, Purity, Customer, Sale } from './types';

export const STORE_NAME = "Prabhudas Jewelers";

export const Logo = () => (
  <div className="flex items-center gap-3">
    <svg width="40" height="40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M50 5L95 85H5L50 5Z" stroke="#B8860B" strokeWidth="8" fill="none"/>
      <path d="M50 25L75 70H25L50 25Z" fill="#B8860B"/>
      <text x="35" y="95" fill="#1a1a1a" fontSize="8" fontWeight="bold">BIS HALLMARK</text>
    </svg>
    <span className="text-xl font-bold tracking-tight luxury-gold font-serif">PRABHUDAS JEWELERS</span>
  </div>
);

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    sku: 'PJ-G-001',
    name: 'Antique Gold Bridal Necklace',
    category: 'Necklace',
    metal: MetalType.GOLD,
    purity: Purity.K22,
    grossWeight: 45.2,
    stoneWeight: 2.5,
    netWeight: 42.7,
    stock: 5,
    makingChargePerGram: 450,
    basePrice: 285000,
  },
  {
    id: '2',
    sku: 'PJ-G-002',
    name: 'Diamond Studded Gold Ring',
    category: 'Ring',
    metal: MetalType.GOLD,
    purity: Purity.K18,
    grossWeight: 8.5,
    stoneWeight: 0.5,
    netWeight: 8.0,
    stock: 12,
    makingChargePerGram: 600,
    basePrice: 52000,
  },
  {
    id: '3',
    sku: 'PJ-S-001',
    name: 'Sterling Silver Payal',
    category: 'Anklet',
    metal: MetalType.SILVER,
    purity: Purity.SILVER_925,
    grossWeight: 35.0,
    stoneWeight: 0,
    netWeight: 35.0,
    stock: 25,
    makingChargePerGram: 50,
    basePrice: 4500,
  }
];

export const MOCK_CUSTOMERS: Customer[] = [
  { id: 'c1', name: 'Rajesh Sharma', phone: '9876543210', email: 'rajesh@example.com', address: '123 Alkapuri, Vadodara', totalSpent: 450000, lastVisit: '2023-11-20' },
  { id: 'c2', name: 'Priya Patel', phone: '9988776655', email: 'priya@example.com', address: '456 Gotri Road, Vadodara', totalSpent: 125000, lastVisit: '2023-12-05' }
];

export const MOCK_SALES: Sale[] = [
  {
    id: 'S-1001',
    date: '2023-12-01',
    customerId: 'c1',
    customerName: 'Rajesh Sharma',
    items: [],
    subtotal: 52000,
    taxTotal: 1560,
    discount: 500,
    grandTotal: 53060,
    paymentMethod: 'Card'
  },
  {
    id: 'S-1002',
    date: '2023-12-02',
    customerId: 'c2',
    customerName: 'Priya Patel',
    items: [],
    subtotal: 4500,
    taxTotal: 135,
    discount: 0,
    grandTotal: 4635,
    paymentMethod: 'UPI'
  }
];
