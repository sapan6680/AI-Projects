
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend 
} from 'recharts';

const COLORS = ['#B8860B', '#DAA520', '#FFD700', '#F0E68C'];

const StatCard: React.FC<{ title: string, value: string, trend: string, positive?: boolean, icon: string }> = ({ title, value, trend, positive, icon }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${positive ? 'bg-amber-50' : 'bg-slate-50'}`}>
        <i className={`fa-solid ${icon} text-xl luxury-gold`}></i>
      </div>
      <span className={`text-xs font-bold px-2 py-1 rounded-full ${positive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
        {positive ? '+' : ''}{trend}
      </span>
    </div>
    <p className="text-slate-500 text-sm font-medium">{title}</p>
    <h3 className="text-2xl font-bold text-slate-800 mt-1">{value}</h3>
  </div>
);

const Dashboard: React.FC = () => {
  const { sales, customers, products } = useStore();
  const navigate = useNavigate();

  const totalRevenue = sales.reduce((sum, s) => sum + s.grandTotal, 0);
  const lowStockItems = products.filter(p => p.stock <= 5).length;

  const salesData = [
    { name: 'Mon', sales: 45000 }, { name: 'Tue', sales: 52000 },
    { name: 'Wed', sales: 38000 }, { name: 'Thu', sales: 65000 },
    { name: 'Fri', sales: 85000 }, { name: 'Sat', sales: 120000 },
    { name: 'Sun', sales: totalRevenue > 0 ? totalRevenue / 10 : 95000 },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Business Overview</h2>
          <p className="text-slate-500 mt-1">Real-time performance metrics for Prabhudas Jewelers.</p>
        </div>
        <div className="flex gap-2">
          <button className="bg-white px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50">
            <i className="fa-solid fa-calendar mr-2"></i>Last 7 Days
          </button>
          <button onClick={() => window.print()} className="luxury-bg-gold text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90 shadow-sm">
            <i className="fa-solid fa-download mr-2"></i>Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Revenue" value={`₹${totalRevenue.toLocaleString()}`} trend="12.5%" positive icon="fa-indian-rupee-sign" />
        <StatCard title="Total Sales" value={sales.length.toString()} trend="4.2%" positive icon="fa-shopping-bag" />
        <StatCard title="Total Customers" value={customers.length.toString()} trend="8.1%" positive icon="fa-user-plus" />
        <StatCard title="Low Stock Alerts" value={lowStockItems.toString()} trend="2.4%" positive={lowStockItems === 0} icon="fa-clock" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Sales Performance</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B8860B" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#B8860B" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} />
                <Tooltip />
                <Area type="monotone" dataKey="sales" stroke="#B8860B" strokeWidth={3} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Popular Categories</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={[{name: 'Gold', value: 70}, {name: 'Silver', value: 20}, {name: 'Other', value: 10}]} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {COLORS.map((c, i) => <Cell key={i} fill={c} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">Recent Transactions</h3>
            <button onClick={() => navigate('/reports')} className="text-amber-600 text-sm font-semibold hover:underline">View All</button>
          </div>
          <table className="w-full">
            <tbody className="divide-y divide-slate-100">
              {sales.slice(0, 5).map((s, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium">{s.customerName}</td>
                  <td className="px-6 py-4 text-sm font-bold">₹{s.grandTotal.toLocaleString()}</td>
                  <td className="px-6 py-4 text-xs font-bold uppercase text-green-600">Completed</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Stock Alerts</h3>
          <div className="space-y-4">
            {products.filter(p => p.stock <= 5).slice(0, 3).map((p, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <p className="text-sm font-bold text-slate-800">{p.name}</p>
                  <p className="text-xs text-slate-500">Available: {p.stock} units</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full font-bold bg-amber-100 text-amber-700">Low Stock</span>
              </div>
            ))}
          </div>
          <button onClick={() => navigate('/inventory')} className="w-full mt-6 py-3 text-sm font-bold luxury-gold border-2 border-amber-600 rounded-xl hover:bg-amber-50">
            Manage Inventory
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
