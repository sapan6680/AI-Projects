
import React, { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { STORE_NAME } from '../constants';
import { Product, SaleItem, Customer } from '../types';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const POS: React.FC = () => {
  const { products, customers, completeSale, addCustomer } = useStore();
  const location = useLocation();
  
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [discount, setDiscount] = useState(0);

  // Customer Management States
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState(customers[0]?.id || '');
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });

  // Listen for the "New Bill" signal from the global header
  useEffect(() => {
    if (location.state?.reset) {
      handleNewBill();
    }
  }, [location.state]);

  const handleNewBill = () => {
    setCart([]);
    setDiscount(0);
    setSearchTerm('');
    setIsNewCustomer(false);
    setNewCustomer({ name: '', phone: '' });
    if (customers.length > 0) setSelectedCustomerId(customers[0].id);
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      p.sku.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, products]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert("Item out of stock!");
      return;
    }
    const newItem: SaleItem = {
      productId: product.id,
      name: product.name,
      metal: product.metal,
      purity: product.purity,
      weight: product.netWeight,
      price: product.basePrice,
      makingCharge: product.makingChargePerGram * product.netWeight,
      tax: product.basePrice * 0.03,
      total: product.basePrice + (product.makingChargePerGram * product.netWeight) + (product.basePrice * 0.03)
    };
    setCart([...cart, newItem]);
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price + item.makingCharge, 0);
    const tax = cart.reduce((sum, item) => sum + item.tax, 0);
    return {
      subtotal, tax,
      grandTotal: subtotal + tax - discount
    };
  }, [cart, discount]);

  const handlePay = () => {
    if (cart.length === 0) return alert("Cart is empty");

    let targetCustomerId = selectedCustomerId;
    let targetCustomerName = '';

    if (isNewCustomer) {
      if (!newCustomer.name || !newCustomer.phone) {
        return alert("Please enter New Customer name and phone number.");
      }
      
      const customerId = `C-${Date.now()}`;
      const newCustObj: Customer = {
        id: customerId,
        name: newCustomer.name,
        phone: newCustomer.phone,
        email: '',
        address: '',
        totalSpent: 0,
        lastVisit: new Date().toISOString().split('T')[0]
      };
      
      // Save new customer to store
      addCustomer(newCustObj);
      targetCustomerId = customerId;
      targetCustomerName = newCustomer.name;
    } else {
      const existing = customers.find(c => c.id === selectedCustomerId);
      if (!existing) return alert("Please select a customer");
      targetCustomerName = existing.name;
    }
    
    completeSale({
      customerId: targetCustomerId,
      customerName: targetCustomerName,
      items: cart,
      subtotal: totals.subtotal,
      taxTotal: totals.tax,
      discount: discount,
      grandTotal: totals.grandTotal,
      paymentMethod: 'UPI'
    });

    alert(`Transaction Successful for ${targetCustomerName}!`);
    handleNewBill();
  };

  const handleHold = () => {
    if (cart.length === 0) return;
    localStorage.setItem('held_cart', JSON.stringify({ cart, selectedCustomerId, discount }));
    alert("Bill put on hold.");
    handleNewBill();
  };

  const generatePDF = () => {
    if (cart.length === 0) return alert("Cart is empty!");
    const doc = new jsPDF();
    doc.setFontSize(22);
    doc.setTextColor(184, 134, 11);
    doc.text(STORE_NAME, 105, 20, { align: 'center' });
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("GSTIN: 24AAACX0000Z1Z5", 105, 30, { align: 'center' });
    
    const tableData = cart.map(item => [item.name, `${item.weight}g`, `INR ${item.total.toLocaleString()}`]);
    autoTable(doc, { 
      startY: 50, 
      head: [['Item', 'Weight', 'Total']], 
      body: tableData,
      headStyles: { fillColor: [184, 134, 11] }
    });
    doc.save(`Invoice_${Date.now()}.pdf`);
  };

  return (
    <div className="flex flex-col xl:flex-row gap-8 h-[calc(100vh-160px)]">
      {/* Product Selection Area */}
      <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="relative">
            <input 
              type="text" placeholder="Search by name or scan SKU..." 
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-500 outline-none transition-all"
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            />
            <i className="fa-solid fa-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"></i>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 bg-slate-50/20">
          {filteredProducts.map(product => (
            <div key={product.id} onClick={() => addToCart(product)} className="p-4 rounded-xl border border-slate-100 hover:border-amber-400 hover:shadow-md cursor-pointer transition-all bg-white relative group">
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-500 rounded uppercase font-bold tracking-wider">{product.sku}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${product.stock > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                </span>
              </div>
              <h4 className="font-bold text-slate-800 text-sm mb-1">{product.name}</h4>
              <p className="text-xs text-slate-500 mb-2">{product.metal} | {product.netWeight}g</p>
              <p className="text-lg font-bold luxury-gold">₹{product.basePrice.toLocaleString()}</p>
              <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-lg">
                  <i className="fa-solid fa-plus"></i>
                </div>
              </div>
            </div>
          ))}
          {filteredProducts.length === 0 && (
            <div className="col-span-full py-12 text-center text-slate-400">
              <i className="fa-solid fa-magnifying-glass text-3xl mb-2"></i>
              <p>No products found matching your search.</p>
            </div>
          )}
        </div>
      </div>

      {/* Cart & Billing Sidebar */}
      <div className="w-full xl:w-[400px] flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-slate-800">Current Order</h3>
            <div className="flex gap-3">
              <button onClick={handleNewBill} title="New Bill" className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-amber-50 hover:text-amber-600 transition-all">
                <i className="fa-solid fa-rotate-left"></i>
              </button>
              <button onClick={() => setCart([])} title="Clear Cart" className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all">
                <i className="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </div>

          {/* Customer Selection / Addition */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                {isNewCustomer ? 'New Customer Info' : 'Select Customer'}
              </label>
              <button 
                onClick={() => setIsNewCustomer(!isNewCustomer)}
                className={`text-xs font-bold px-2 py-1 rounded transition-colors ${isNewCustomer ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}
              >
                {isNewCustomer ? <><i className="fa-solid fa-users mr-1"></i> Existing</> : <><i className="fa-solid fa-user-plus mr-1"></i> New</>}
              </button>
            </div>
            
            {isNewCustomer ? (
              <div className="grid grid-cols-2 gap-2 animate-scaleIn">
                <input 
                  placeholder="Full Name" 
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:border-amber-500 outline-none"
                  value={newCustomer.name}
                  onChange={e => setNewCustomer({...newCustomer, name: e.target.value})}
                />
                <input 
                  placeholder="Phone" 
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:border-amber-500 outline-none"
                  value={newCustomer.phone}
                  onChange={e => setNewCustomer({...newCustomer, phone: e.target.value})}
                />
              </div>
            ) : (
              <select 
                className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 outline-none text-sm font-bold focus:border-amber-500"
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
              >
                {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
              </select>
            )}
          </div>
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 min-h-[150px] bg-slate-50/10">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-300">
              <i className="fa-solid fa-shopping-cart text-4xl mb-2"></i>
              <p className="text-sm font-medium">Cart is currently empty</p>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div key={idx} className="flex justify-between items-start animate-fadeIn group">
                <div className="flex-1">
                  <p className="text-sm font-bold text-slate-700 leading-tight">{item.name}</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">{item.weight}g | {item.purity} | MC: ₹{item.makingCharge.toLocaleString()}</p>
                </div>
                <div className="text-right pl-4">
                  <p className="text-sm font-bold luxury-gold">₹{item.total.toLocaleString()}</p>
                  <button onClick={() => removeFromCart(idx)} className="text-red-400 text-[10px] uppercase font-bold hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100">Remove</button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Payment */}
        <div className="p-6 bg-white border-t border-slate-200 space-y-3 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <div className="flex justify-between text-sm text-slate-600">
            <span>Subtotal (incl. Making)</span>
            <span className="font-semibold text-slate-800">₹{totals.subtotal.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-sm text-slate-600">
            <span>GST (3%)</span>
            <span className="font-semibold text-slate-800">₹{totals.tax.toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-600">Applied Discount</span>
            <div className="relative">
              <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">₹</span>
              <input 
                type="number" 
                className="w-24 bg-slate-50 border border-slate-200 text-right text-sm pl-6 pr-2 py-1.5 rounded-lg focus:ring-1 focus:ring-amber-500 outline-none font-bold text-slate-700" 
                value={discount || ''} 
                onChange={e => setDiscount(Number(e.target.value))} 
              />
            </div>
          </div>
          
          <div className="flex justify-between text-xl font-bold pt-3 border-t border-slate-100">
            <span className="text-slate-800">Total Payable</span>
            <span className="luxury-gold">₹{totals.grandTotal.toLocaleString()}</span>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <button onClick={handleHold} className="py-3 border-2 border-slate-100 rounded-xl font-bold text-slate-500 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
              <i className="fa-solid fa-pause"></i>
              Hold
            </button>
            <button onClick={handlePay} className="py-3 luxury-bg-gold text-white rounded-xl font-bold shadow-lg hover:opacity-95 transform active:scale-95 transition-all flex items-center justify-center gap-2">
              <i className="fa-solid fa-check-double"></i>
              Pay Now
            </button>
          </div>
          
          <button onClick={generatePDF} className="w-full py-2 text-[10px] font-bold text-slate-400 hover:text-amber-600 transition-colors uppercase tracking-[0.2em] border-t border-slate-50 pt-4">
            <i className="fa-solid fa-file-pdf mr-2"></i>Download Digital Invoice
          </button>
        </div>
      </div>
    </div>
  );
};

export default POS;
