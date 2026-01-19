
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, Customer, Sale } from '../types';
import { MOCK_PRODUCTS, MOCK_CUSTOMERS, MOCK_SALES } from '../constants';

interface StoreContextType {
  products: Product[];
  customers: Customer[];
  sales: Sale[];
  addProduct: (product: Product) => void;
  bulkAddProducts: (newProducts: Product[]) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCustomer: (customer: Customer) => void;
  completeSale: (saleData: Omit<Sale, 'id' | 'date'>) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

// Helper to safely load from local storage
const loadFromStorage = <T,>(key: string, defaultValue: T): T => {
  const stored = localStorage.getItem(key);
  if (!stored) return defaultValue;
  try {
    return JSON.parse(stored) as T;
  } catch (e) {
    console.error(`Error loading ${key} from storage`, e);
    return defaultValue;
  }
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize state from LocalStorage or fallback to Mock Data
  const [products, setProducts] = useState<Product[]>(() => 
    loadFromStorage('pj_products', MOCK_PRODUCTS)
  );
  const [customers, setCustomers] = useState<Customer[]>(() => 
    loadFromStorage('pj_customers', MOCK_CUSTOMERS)
  );
  const [sales, setSales] = useState<Sale[]>(() => 
    loadFromStorage('pj_sales', MOCK_SALES)
  );

  // Sync state to LocalStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('pj_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('pj_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('pj_sales', JSON.stringify(sales));
  }, [sales]);

  const addProduct = (p: Product) => setProducts(prev => [...prev, p]);

  const bulkAddProducts = (newProducts: Product[]) => {
    setProducts(prev => [...prev, ...newProducts]);
  };
  
  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  const addCustomer = (c: Customer) => setCustomers(prev => [...prev, c]);

  const completeSale = (saleData: Omit<Sale, 'id' | 'date'>) => {
    const today = new Date().toISOString().split('T')[0];
    const newSale: Sale = {
      ...saleData,
      id: `S-${Date.now()}`,
      date: today
    };

    setSales(prev => [newSale, ...prev]);

    // Update inventory stock
    saleData.items.forEach(item => {
      setProducts(prev => prev.map(p => {
        if (p.id === item.productId) {
          return { ...p, stock: Math.max(0, p.stock - 1) };
        }
        return p;
      }));
    });

    // Update customer spending and last visit
    setCustomers(prev => prev.map(c => {
      if (c.id === saleData.customerId) {
        return {
          ...c,
          totalSpent: c.totalSpent + saleData.grandTotal,
          lastVisit: today
        };
      }
      return c;
    }));
  };

  return (
    <StoreContext.Provider value={{ 
      products, customers, sales, 
      addProduct, bulkAddProducts, updateProduct, deleteProduct, 
      addCustomer, completeSale 
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};
