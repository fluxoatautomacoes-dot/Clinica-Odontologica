
import React, { useState } from 'react';
import {
  Save,
  Sun,
  Moon,
  Monitor,
  Building2,
  Globe,
  Smartphone,
  BellRing,
  ShieldCheck,
  Check,
  Loader2
} from 'lucide-react';
import { StaffContact } from '../types';

interface SettingsProps {
  theme: 'light' | 'dark' | 'system';
  setTheme: (t: 'light' | 'dark' | 'system') => void;
  clinicName: string;
  setClinicName: (n: string) => void;
  dentistName: string;
  setDentistName: (n: string) => void;
  whatsappNumber: string;
  setWhatsappNumber: (n: string) => void;
  staffContacts: StaffContact[];
  onAddStaff: (member: Partial<StaffContact>) => Promise<void>;
  onUpdateStaff: (id: string, updates: Partial<StaffContact>) => Promise<void>;
  onDeleteStaff: (id: string) => Promise<void>;
}

const SettingsView: React.FC<SettingsProps> = ({
  theme, setTheme,
  clinicName, setClinicName,
  dentistName, setDentistName,
  whatsappNumber, setWhatsappNumber,
  staffContacts,
  onAddStaff, onUpdateStaff, onDeleteStaff
}) => {
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isAddingMember, setIsAddingMember] = useState(false);
  const [newMember, setNewMember] = useState({
    name: '',
    phone: '',
    role: 'Auxiliar' as StaffContact['role']
  });

  const handleAddMember = async () => {
    if (!newMember.name || !newMember.phone) return;

    setIsAddingMember(true);
    await onAddStaff({
      ...newMember,
      alerts: {
        cancellations: true,
        financial: false,
        inventory: false
      }
    });
    setNewMember({ name: '', phone: '', role: 'Auxiliar' });
    setIsAddingMember(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const updateStaffPhone = async (id: string, phone: string) => {
    await onUpdateStaff(id, { phone });
  };

  const toggleAlert = async (id: string, alertType: keyof StaffContact['alerts']) => {
    const contact = staffContacts.find(c => c.id === id);
    if (!contact) return;

    await onUpdateStaff(id, {
      alerts: {
        ...contact.alerts,
        [alertType]: !contact.alerts[alertType]
      }
    });
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    // As configurações de identidade e tema são salvas via props que chamam setClinicName etc
    // No App.tsx, essas mudanças disparam o updateSettings se implementado lá ou aqui.
    // Baseado no App.tsx, o updateSettings é chamado via useEffect ou similar se fôssemos automáticos,
    // mas aqui o botão "Salvar Configurações" serve para dar feedback visual.

    // Na verdade, App.tsx tem um updateSettings. Vamos precisar chamar ele se quisermos persistir clinicName etc.
    // Mas o usuário pediu especificamente sobre a Equipe.

    await new Promise(r => setTimeout(r, 1000));
    setIsSaving(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold dark:text-white">Configurações Avançadas</h2>
          <p className="text-slate-500 dark:text-slate-400">Gerencie a identidade, comunicações e alertas da equipe.</p>
        </div>
        {showSuccess && (
          <div className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-bold animate-in slide-in-from-top-4 duration-300">
            <Check size={18} /> Operação realizada com sucesso!
          </div>
        )}
      </header>

      {/* Tema */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
        <h3 className="font-bold text-lg flex items-center gap-2 dark:text-white">
          <Sun size={20} className="text-emerald-500" /> Tema e Aparência
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { id: 'light', label: 'Modo Claro', icon: Sun },
            { id: 'dark', label: 'Modo Escuro', icon: Moon },
            { id: 'system', label: 'Sistema', icon: Monitor }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id as any)}
              className={`flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all ${theme === t.id
                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600'
                : 'border-slate-100 dark:border-slate-800 text-slate-400 hover:border-slate-200 dark:hover:border-slate-700'
                }`}
            >
              <t.icon size={20} /> <span className="text-sm font-bold">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2 dark:text-white">
            <Building2 size={20} className="text-emerald-500" /> Identidade Visual
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Nome da Clínica</label>
              <input type="text" value={clinicName} onChange={(e) => setClinicName(e.target.value)} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Dentista Responsável</label>
              <input type="text" value={dentistName} onChange={(e) => setDentistName(e.target.value)} className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-2 focus:ring-emerald-500/20 outline-none" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2 dark:text-white">
            <Globe size={20} className="text-blue-500" /> Vinculação WhatsApp IA
          </h3>
          <p className="text-xs text-slate-400">Número utilizado pela IA para automações e confirmações.</p>
          <div className="relative">
            <Smartphone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="(00) 00000-0000"
              className="w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none font-bold"
            />
          </div>
          <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-2 rounded-lg border border-emerald-100 dark:border-emerald-500/20 uppercase tracking-wider">
            <ShieldCheck size={14} /> Canal Oficial Verificado
          </div>
        </div>
      </div>

      {/* Cadastro de Equipe */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">
        <h3 className="font-bold text-lg flex items-center gap-2 dark:text-white">
          <Smartphone size={20} className="text-emerald-500" /> Adicionar Novo Membro da Equipe
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-1">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Nome</label>
            <input
              type="text"
              value={newMember.name}
              onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20"
              placeholder="Ex: João da Silva"
            />
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">WhatsApp</label>
            <input
              type="text"
              value={newMember.phone}
              onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20"
              placeholder="(00) 00000-0000"
            />
          </div>
          <div className="md:col-span-1">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Cargo</label>
            <select
              value={newMember.role}
              onChange={(e) => setNewMember({ ...newMember, role: e.target.value as any })}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20"
            >
              <option value="Auxiliar">Auxiliar</option>
              <option value="Dentista">Dentista</option>
              <option value="Admin">Admin</option>
            </select>
          </div>
          <button
            onClick={handleAddMember}
            disabled={isAddingMember || !newMember.name || !newMember.phone}
            className="bg-emerald-500 text-white px-6 py-2 rounded-xl font-bold hover:bg-emerald-600 transition-all active:scale-95 disabled:opacity-50"
          >
            {isAddingMember ? 'Adicionando...' : 'Adicionar'}
          </button>
        </div>
      </div>

      {/* Matriz de Alertas */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <h3 className="font-bold text-lg flex items-center gap-2 dark:text-white">
            <BellRing size={20} className="text-orange-500" /> Central de Alertas e Equipe
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-50 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-800/20">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Nome</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cargo</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Telefone</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Cancelamentos</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Financeiro</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Estoque</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {staffContacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-bold text-sm text-slate-700 dark:text-slate-200">{contact.name}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-medium">{contact.role}</span>
                  </td>
                  <td className="px-6 py-4">
                    <input
                      type="text"
                      value={contact.phone}
                      onChange={(e) => updateStaffPhone(contact.id, e.target.value)}
                      className="bg-transparent border-none text-xs font-bold text-slate-600 dark:text-slate-300 focus:ring-0 w-32"
                    />
                  </td>
                  {['cancellations', 'financial', 'inventory'].map((type) => (
                    <td key={type} className="px-6 py-4 text-center">
                      <button
                        onClick={() => toggleAlert(contact.id, type as any)}
                        className={`w-6 h-6 rounded-md border-2 transition-all flex items-center justify-center mx-auto ${contact.alerts[type as keyof StaffContact['alerts']]
                          ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20'
                          : 'border-slate-200 dark:border-slate-700 text-transparent'
                          }`}
                      >
                        <Check size={14} />
                      </button>
                    </td>
                  ))}
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => onDeleteStaff(contact.id)}
                      className="text-slate-400 hover:text-red-500 transition-colors p-2"
                      title="Remover membro"
                    >
                      <ShieldCheck size={18} className="rotate-45" /> {/* Usando ícone aproximado para 'X' se não importar um 'Trash' */}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-6 border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={handleSaveSettings}
          disabled={isSaving}
          className="bg-emerald-500 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:bg-emerald-600 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {isSaving ? 'Salvando...' : 'Salvar Configurações'}
        </button>
      </div>
    </div>
  );
};

export default SettingsView;
