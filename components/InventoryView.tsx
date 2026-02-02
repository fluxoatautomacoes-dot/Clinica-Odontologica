
import React, { useState } from 'react';
import {
  Package,
  AlertTriangle,
  Plus,
  Minus,
  Search,
  Send,
  ShoppingBag,
  X,
  CheckCircle2
} from 'lucide-react';
import { InventoryItem, StaffContact } from '../types';

interface InventoryViewProps {
  items: InventoryItem[];
  staffContacts: StaffContact[];
  onUpdateItem: (id: string, updates: Partial<InventoryItem>) => void;
  onAddItem: (item: Partial<InventoryItem>) => void;
}

const categories = ['Restauração', 'Cirurgia', 'EPI', 'Periodontia', 'Limpeza', 'Geral'];

const InventoryView: React.FC<InventoryViewProps> = ({ items, staffContacts, onUpdateItem, onAddItem }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', category: 'Geral', minStock: 5, unit: 'unidades' });

  const updateStock = (id: string, delta: number) => {
    const item = items.find(i => i.id === id);
    if (item) {
      onUpdateItem(id, { currentStock: Math.max(0, item.currentStock + delta) });
    }
  };

  const handleSendPurchaseAlert = (item: InventoryItem) => {
    const admin = staffContacts.find(c => c.role === 'Admin');
    const msg = encodeURIComponent(`⚠️ ALERTA DE ESTOQUE - ${item.name}\nEstoque atual: ${item.currentStock} ${item.unit}\nNível mínimo: ${item.minStock} ${item.unit}\nNecessário realizar pedido urgente.`);

    if (admin?.phone) {
      window.open(`https://wa.me/${admin.phone.replace(/\D/g, '')}?text=${msg}`, '_blank');
    } else {
      alert(`⚠️ ALERTA ENVIADO: Reposição necessária para ${item.name}.`);
    }
  };

  const handleSaveMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const created: Partial<InventoryItem> = {
      name: newItem.name,
      category: newItem.category,
      currentStock: 0,
      minStock: newItem.minStock,
      unit: newItem.unit
    };
    onAddItem(created);
    setIsModalOpen(false);
    setNewItem({ name: '', category: 'Geral', minStock: 5, unit: 'unidades' });
  };

  const lowStockItems = items.filter(i => i.currentStock <= i.minStock);
  const filteredItems = items.filter(i => i.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Estoque e Insumos</h2>
          <p className="text-sm text-slate-500">Controle inteligente de materiais.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
        >
          <Plus size={18} /> Novo Material
        </button>
      </header>

      {lowStockItems.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-900/50 p-4 rounded-2xl flex items-center justify-between gap-4 animate-in zoom-in-95">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500 p-2 rounded-xl text-white"><AlertTriangle size={20} /></div>
            <div><p className="text-sm font-bold text-amber-800 dark:text-amber-400">Atenção: Itens abaixo do mínimo!</p></div>
          </div>
          <button
            onClick={() => handleSendPurchaseAlert(lowStockItems[0])}
            className="bg-amber-500 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-amber-600 transition-all flex items-center gap-2"
          >
            <Send size={14} /> Alertar Compra
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50/50 dark:bg-slate-800/50 flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input type="text" placeholder="Buscar material..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none dark:text-white" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-400 uppercase tracking-wider">
                <th className="px-6 py-4">Item</th>
                <th className="px-6 py-4 text-center">Estoque</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredItems.map((item) => {
                const isLow = item.currentStock <= item.minStock;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-semibold text-slate-700 dark:text-slate-200 block">{item.name}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-bold">{item.category}</span>
                    </td>
                    <td className="px-6 py-4 flex items-center justify-center gap-4">
                      <button onClick={() => updateStock(item.id, -1)} className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500"><Minus size={14} /></button>
                      <div className="text-center w-24">
                        <span className={`text-lg font-bold ${isLow ? 'text-red-500' : 'text-slate-700 dark:text-slate-300'}`}>{item.currentStock}</span>
                        <span className="text-[10px] text-slate-400 block">{item.unit}</span>
                      </div>
                      <button onClick={() => updateStock(item.id, 1)} className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:text-emerald-500"><Plus size={14} /></button>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-[10px] font-bold rounded-full border uppercase ${isLow ? 'bg-red-50 text-red-600 border-red-100 dark:bg-red-500/10 dark:border-red-900' : 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-500/10 dark:border-emerald-900'}`}>
                        {isLow ? 'Abaixo do Mínimo' : 'Estoque OK'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleSendPurchaseAlert(item)}
                        className={`p-2 rounded-xl transition-all ${isLow ? 'bg-amber-500 text-white shadow-lg' : 'bg-slate-100 dark:bg-slate-800 text-slate-300 dark:text-slate-700'}`}
                        disabled={!isLow}
                      ><ShoppingBag size={18} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="p-8 border-b dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-xl text-slate-800 dark:text-white flex items-center gap-3"><Package size={20} /> Cadastrar Material</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleSaveMaterial} className="p-8 space-y-6">
              <input required type="text" value={newItem.name} onChange={e => setNewItem({ ...newItem, name: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white" placeholder="Nome do Material" />
              <select
                value={newItem.category}
                onChange={e => setNewItem({ ...newItem, category: e.target.value })}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white cursor-pointer"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-4">
                <input required type="number" value={newItem.minStock} onChange={e => setNewItem({ ...newItem, minStock: parseInt(e.target.value) })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white" placeholder="Mínimo" />
                <input required type="text" value={newItem.unit} onChange={e => setNewItem({ ...newItem, unit: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white" placeholder="Unidade" />
              </div>
              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 font-bold text-slate-500">Cancelar</button>
                <button type="submit" className="flex-1 bg-emerald-500 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 active:scale-95"><CheckCircle2 size={20} /> Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryView;
