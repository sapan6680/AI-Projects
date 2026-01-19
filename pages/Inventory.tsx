
import React, { useState, useRef } from 'react';
import { useStore } from '../context/StoreContext';
import { MetalType, Purity, Product } from '../types';
import * as XLSX from 'xlsx';

const Inventory: React.FC = () => {
  const { products, bulkAddProducts, deleteProduct, addProduct } = useStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [newItem, setNewItem] = useState({
    name: '', sku: '', category: 'Necklace', metal: MetalType.GOLD,
    purity: Purity.K22, weight: 0, price: 0, stock: 0
  });

  const handleExport = () => {
    // We export using the raw Product keys, so headers will be 'sku', 'name', etc.
    const ws = XLSX.utils.json_to_sheet(products);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Inventory");
    XLSX.writeFile(wb, "Prabhudas_Inventory_Export.xlsx");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const bstr = event.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary', cellDates: true });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        
        // Convert to JSON - preserves row order
        const data = XLSX.utils.sheet_to_json(ws);
        
        if (data.length === 0) {
          alert("The file is empty or formatted incorrectly.");
          return;
        }

        const itemsToImport: Product[] = [];
        const now = Date.now();

        data.forEach((row: any, index: number) => {
          // Flexible mapping to support both our export format and manual inputs
          const name = row.name || row.Name || row.item_name || row.item || 'Imported Item';
          const sku = row.sku || row.SKU || row.sku_code || `IMP-${now}-${index}`;
          const category = row.category || row.Category || row.type || 'General';
          
          // Map metal and purity, fallback to defaults if not found or invalid
          const metalRaw = row.metal || row.Metal || 'Gold';
          const metal = Object.values(MetalType).includes(metalRaw as MetalType) 
            ? (metalRaw as MetalType) 
            : MetalType.GOLD;

          const purityRaw = row.purity || row.Purity || '22K';
          const purity = Object.values(Purity).includes(purityRaw as Purity) 
            ? (purityRaw as Purity) 
            : Purity.K22;

          const grossWeight = parseFloat(row.grossWeight || row.Weight || row.gross_weight || '0');
          const stoneWeight = parseFloat(row.stoneWeight || row.stone_weight || '0');
          const netWeight = parseFloat(row.netWeight || row.net_weight || (grossWeight - stoneWeight) || '0');
          
          const price = parseFloat(row.basePrice || row.Price || row.base_price || row.mrp || '0');
          const stock = parseInt(row.stock || row.Stock || row.quantity || '0', 10);
          const makingCharge = parseFloat(row.makingChargePerGram || row.making_charge || '500');

          itemsToImport.push({
            id: `P-IMP-${now}-${index}`,
            sku,
            name,
            category,
            metal,
            purity,
            grossWeight,
            stoneWeight,
            netWeight,
            stock,
            makingChargePerGram: makingCharge,
            basePrice: price
          });
        });

        bulkAddProducts(itemsToImport);
        alert(`Successfully imported ${itemsToImport.length} items from ${file.name} in chronological order.`);
      } catch (error) {
        console.error("Error parsing file:", error);
        alert("Failed to parse the file. Please ensure it is a valid .xlsx or .csv file.");
      }
    };

    reader.readAsBinaryString(file);
    // Reset file input so same file can be uploaded again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    addProduct({
      id: `P-${Date.now()}`,
      sku: newItem.sku || `SKU-${Date.now()}`,
      name: newItem.name,
      category: newItem.category,
      metal: newItem.metal,
      purity: newItem.purity,
      grossWeight: newItem.weight,
      stoneWeight: 0,
      netWeight: newItem.weight,
      stock: newItem.stock,
      makingChargePerGram: 500,
      basePrice: newItem.price
    });
    setShowAddModal(false);
    setNewItem({
      name: '', sku: '', category: 'Necklace', metal: MetalType.GOLD,
      purity: Purity.K22, weight: 0, price: 0, stock: 0
    });
    alert("Item Added Successfully");
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Inventory Management</h2>
          <p className="text-slate-500">Track and manage your jewelry stock.</p>
        </div>
        <div className="flex gap-2">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept=".xlsx, .xls, .csv"
          />
          <button 
            onClick={triggerFileUpload}
            className="bg-white px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-all shadow-sm"
          >
            <i className="fa-solid fa-file-import mr-2"></i>Import (Excel/CSV)
          </button>
          <button onClick={handleExport} className="bg-white px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition-all shadow-sm">
            <i className="fa-solid fa-file-export mr-2"></i>Export Stock
          </button>
          <button onClick={() => setShowAddModal(true)} className="luxury-bg-gold text-white px-6 py-2 rounded-lg text-sm font-bold shadow-lg hover:opacity-90">
            <i className="fa-solid fa-plus mr-2"></i>Add New Item
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Item Details</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Metal</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Weight</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Base Price</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase">Stock</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                  <i className="fa-solid fa-box-open text-4xl mb-2 block"></i>
                  Inventory is currently empty.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-800">{p.name}</p>
                    <p className="text-xs text-slate-400 uppercase tracking-tighter">{p.sku}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs px-2 py-1 bg-amber-50 text-amber-700 rounded-full font-bold">{p.metal} {p.purity}</span>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">{p.netWeight}g</td>
                  <td className="px-6 py-4 text-sm font-bold text-slate-800">₹{p.basePrice.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-bold ${p.stock <= 5 ? 'text-red-600' : 'text-slate-700'}`}>{p.stock} Units</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => deleteProduct(p.id)} className="p-2 text-red-400 hover:text-red-600 transition-colors"><i className="fa-solid fa-trash"></i></button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl animate-scaleIn">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold luxury-gold">Register New Jewelry Piece</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark text-xl"></i>
              </button>
            </div>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Product Name</label>
                <input required placeholder="Item Name" className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">SKU</label>
                <input placeholder="SKU (Optional)" className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" value={newItem.sku} onChange={e => setNewItem({...newItem, sku: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Weight (g)</label>
                  <input required type="number" step="0.01" placeholder="Weight" className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" value={newItem.weight || ''} onChange={e => setNewItem({...newItem, weight: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Base Price</label>
                  <input required type="number" placeholder="Price" className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" value={newItem.price || ''} onChange={e => setNewItem({...newItem, price: Number(e.target.value)})} />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-1">Initial Stock</label>
                <input required type="number" placeholder="Initial Stock" className="w-full p-3 border rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" value={newItem.stock || ''} onChange={e => setNewItem({...newItem, stock: Number(e.target.value)})} />
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 bg-slate-100 rounded-xl font-bold text-slate-600 hover:bg-slate-200 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-3 luxury-bg-gold text-white rounded-xl font-bold hover:opacity-90 shadow-lg">Save Item</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
