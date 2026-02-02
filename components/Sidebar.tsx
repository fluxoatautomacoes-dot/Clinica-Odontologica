import React from 'react';
import {
  LayoutDashboard, MessageSquare, Calendar, Users, Settings, DollarSign, Package, Menu, Stethoscope, LogOut
} from 'lucide-react';
import { View } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  currentView: View;
  onNavigate: (view: View) => void;
  onLogout: () => void;
  clinicName: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onToggle,
  currentView,
  onNavigate,
  onLogout,
  clinicName
}) => {
  const menuItems = [
    { id: View.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: View.WHATSAPP_IA, label: 'WhatsApp IA', icon: MessageSquare },
    { id: View.AGENDA, label: 'Agenda', icon: Calendar },
    { id: View.PATIENTS, label: 'Pacientes', icon: Users },
    { id: View.FINANCIAL, label: 'Financeiro', icon: DollarSign },
    { id: View.INVENTORY, label: 'Estoque', icon: Package },
    { id: View.SETTINGS, label: 'Configurações', icon: Settings },
  ];

  return (
    <aside className={`${isOpen ? 'w-64' : 'w-20'} bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transition-all duration-300 flex flex-col z-40`}>
      <div className="p-6 flex items-center gap-3">
        <div className="bg-emerald-500 p-2 rounded-lg text-white"><Stethoscope size={24} /></div>
        {isOpen && <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white truncate">{clinicName}</span>}
      </div>
      <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${currentView === item.id ? 'bg-emerald-500 text-white font-semibold shadow-md' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
          >
            <item.icon size={20} />
            {isOpen && <span>{item.label}</span>}
          </button>
        ))}
      </nav>
      <div className="p-4 space-y-2 border-t border-slate-100 dark:border-slate-800">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 p-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all font-medium"
        >
          <LogOut size={20} />
          {isOpen && <span>Sair</span>}
        </button>
        <button onClick={onToggle} className="w-full p-3 text-slate-400 hover:text-emerald-500 transition-colors flex justify-center">
          <Menu size={20} />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
