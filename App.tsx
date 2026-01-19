
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo, STORE_NAME } from './constants';
import { StoreProvider } from './context/StoreContext';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Inventory from './pages/Inventory';
import Customers from './pages/Customers';
import Reports from './pages/Reports';
import AIAssistant from './components/AIAssistant';

const SidebarItem: React.FC<{ to: string, icon: string, label: string }> = ({ to, icon, label }) => {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link 
      to={to} 
      className={`flex items-center gap-3 px-6 py-4 transition-all duration-200 ${isActive ? 'sidebar-item-active' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}`}
    >
      <i className={`fa-solid ${icon} w-5 text-lg`}></i>
      <span className="font-medium">{label}</span>
    </Link>
  );
};

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const handleNewBill = () => {
    navigate('/pos', { state: { reset: Date.now() } });
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-white border-r border-slate-200 transition-all duration-300 flex flex-col z-20 sticky top-0 h-screen`}>
        <div className="p-6 flex items-center justify-between border-b border-slate-100">
          {isSidebarOpen ? <Logo /> : <div className="mx-auto"><i className="fa-solid fa-gem text-2xl luxury-gold"></i></div>}
        </div>
        <nav className="mt-6 flex-1">
          <SidebarItem to="/" icon="fa-chart-line" label="Dashboard" />
          <SidebarItem to="/pos" icon="fa-cash-register" label="Point of Sale" />
          <SidebarItem to="/inventory" icon="fa-boxes-stacked" label="Inventory" />
          <SidebarItem to="/customers" icon="fa-users" label="Customers" />
          <SidebarItem to="/reports" icon="fa-file-invoice-dollar" label="Reports" />
        </nav>
        <div className="p-6 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">A</div>
            {isSidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-sm font-semibold truncate text-slate-800">Admin User</p>
                <p className="text-xs text-slate-500 truncate">Store Owner</p>
              </div>
            )}
          </div>
        </div>
      </aside>
      <main className="flex-1 flex flex-col min-w-0 relative">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="text-slate-500 hover:text-slate-800">
              <i className="fa-solid fa-bars-staggered text-xl"></i>
            </button>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-semibold text-slate-700 hidden sm:block">{STORE_NAME}</h1>
              <span className="hidden md:flex items-center gap-1 text-[10px] font-bold bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full border border-amber-100 uppercase tracking-widest">
                <i className="fa-solid fa-sparkles text-[8px]"></i> AI Enhanced
              </span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={handleNewBill}
              className="luxury-bg-gold text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <i className="fa-solid fa-plus"></i>
              <span>New Bill</span>
            </button>
          </div>
        </header>
        <div className="p-8">
          {children}
        </div>
        
        {/* Gemini AI Advisor Integration */}
        <AIAssistant />
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <StoreProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/pos" element={<POS />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/reports" element={<Reports />} />
          </Routes>
        </Layout>
      </Router>
    </StoreProvider>
  );
};

export default App;
