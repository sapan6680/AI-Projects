
import React from 'react';
import { useStore } from '../context/StoreContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const Reports: React.FC = () => {
  const { sales } = useStore();
  
  const totalGross = sales.reduce((sum, s) => sum + s.subtotal, 0);
  const totalTax = sales.reduce((sum, s) => sum + s.taxTotal, 0);
  const totalDiscount = sales.reduce((sum, s) => sum + s.discount, 0);
  const netRevenue = sales.reduce((sum, s) => sum + s.grandTotal, 0);

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Sales & Inventory Reports</h2>
          <p className="text-slate-500">Detailed financial analysis based on {sales.length} transactions.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={() => window.print()} className="bg-white px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
            <i className="fa-solid fa-print mr-2"></i>Print Summary
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Recent Sales Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sales.slice(0, 10).map(s => ({ name: s.customerName.split(' ')[0], total: s.grandTotal }))}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="total" fill="#B8860B" radius={[4, 4, 0, 0]} name="Sale Amount" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Financial Summary</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-slate-500 text-sm">Gross Sales</span>
                <span className="text-slate-800 font-bold">₹{totalGross.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-slate-500 text-sm">Tax Collected</span>
                <span className="text-slate-800 font-bold">₹{totalTax.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-slate-500 text-sm">Discounts Given</span>
                <span className="text-red-500 font-bold">-₹{totalDiscount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="text-slate-800 font-bold text-lg">Net Revenue</span>
                <span className="text-green-600 font-bold text-2xl">₹{netRevenue.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
