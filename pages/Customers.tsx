
import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';

const Customers: React.FC = () => {
  const { customers, addCustomer } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [newCust, setNewCust] = useState({ name: '', phone: '', email: '', address: '' });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addCustomer({
      id: `C-${Date.now()}`,
      name: newCust.name,
      phone: newCust.phone,
      email: newCust.email,
      address: newCust.address,
      totalSpent: 0,
      lastVisit: new Date().toISOString().split('T')[0]
    });
    setShowModal(false);
    setNewCust({ name: '', phone: '', email: '', address: '' });
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Customer Profiles</h2>
          <p className="text-slate-500">Manage client relationships and sales history.</p>
        </div>
        <button onClick={() => setShowModal(true)} className="luxury-bg-gold text-white px-6 py-2 rounded-lg text-sm font-bold shadow-lg hover:opacity-90 transition-all">
          <i className="fa-solid fa-user-plus mr-2"></i>Add Customer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {customers.map((c) => (
          <div key={c.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-all">
            <h4 className="text-lg font-bold text-slate-800 mb-1">{c.name}</h4>
            <div className="space-y-1 mb-6">
              <p className="text-sm text-slate-500 flex items-center gap-2"><i className="fa-solid fa-phone w-4"></i>{c.phone}</p>
              <p className="text-sm text-slate-500 flex items-center gap-2"><i className="fa-solid fa-location-dot w-4"></i>{c.address}</p>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
              <div>
                <p className="text-[10px] text-slate-400 font-bold uppercase">Spending</p>
                <p className="text-lg font-bold luxury-gold">₹{c.totalSpent.toLocaleString()}</p>
              </div>
              <button className="text-amber-600 text-xs font-bold hover:underline">View History</button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-xl font-bold mb-6 luxury-gold">Register New Customer</h3>
            <form onSubmit={handleAdd} className="space-y-4">
              <input required placeholder="Full Name" className="w-full p-3 border rounded-xl" value={newCust.name} onChange={e => setNewCust({...newCust, name: e.target.value})} />
              <input required placeholder="Phone Number" className="w-full p-3 border rounded-xl" value={newCust.phone} onChange={e => setNewCust({...newCust, phone: e.target.value})} />
              <input placeholder="Email Address" className="w-full p-3 border rounded-xl" value={newCust.email} onChange={e => setNewCust({...newCust, email: e.target.value})} />
              <textarea placeholder="Residential Address" className="w-full p-3 border rounded-xl" value={newCust.address} onChange={e => setNewCust({...newCust, address: e.target.value})} />
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 bg-slate-100 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="flex-1 py-3 luxury-bg-gold text-white rounded-xl font-bold">Add Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
