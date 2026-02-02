
import React, { useState } from 'react';
import {
  DollarSign,
  Plus,
  ArrowDownLeft,
  Wallet,
  Calendar,
  AlertCircle,
  CheckCircle2,
  MessageSquare,
  Search,
  ChevronRight,
  History,
  Clock,
  X,
  User,
  Check
} from 'lucide-react';
import { FinancialRecord, Transaction } from '../types';

const mockFinancials: FinancialRecord[] = [
  {
    patientId: 1,
    patientName: 'Alice Ferreira',
    phone: '5511988221122',
    totalBudget: 4500.00,
    paidAmount: 2250.00,
    dueDate: '2024-05-10',
    transactions: [
      { id: 't1', date: '2024-04-15', amount: 1500.00, method: 'Pix', description: 'Entrada tratamento ortodôntico' },
      { id: 't2', date: '2024-04-22', amount: 750.00, method: 'Cartão de Crédito', description: 'Parcela 1' },
    ]
  },
  {
    patientId: 2,
    patientName: 'Bruno Guimarães',
    phone: '5511977113344',
    totalBudget: 1200.00,
    paidAmount: 1200.00,
    transactions: [
      { id: 't3', date: '2024-04-10', amount: 1200.00, method: 'Pix', description: 'Limpeza e restauração (total)' },
    ]
  },
  {
    patientId: 4,
    patientName: 'Daniel Silva',
    phone: '5511966554433',
    totalBudget: 8900.00,
    paidAmount: 1500.00,
    dueDate: '2024-04-15',
    transactions: [
      { id: 't4', date: '2024-03-20', amount: 1500.00, method: 'Boleto', description: 'Sinal cirurgia' },
    ]
  }
];

interface FinancialViewProps {
  records: FinancialRecord[];
  onAddRecord: (record: FinancialRecord) => void;
}
const FinancialView: React.FC<FinancialViewProps> = ({ records, onAddRecord }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<FinancialRecord | null>(null);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [newBudget, setNewBudget] = useState({
    patientName: '',
    phone: '',
    totalAmount: '',
    initialPayment: '',
    description: '',
    dueDate: '',
    paymentMethod: 'Pix' as Transaction['method']
  });

  const totalReceivable = records.reduce((acc, curr) => acc + (curr.totalBudget - curr.paidAmount), 0);
  const totalReceived = records.reduce((acc, curr) => acc + curr.paidAmount, 0);
  const overdueCount = records.filter(r => r.dueDate && new Date(r.dueDate) < new Date() && (r.totalBudget - r.paidAmount) > 0).length;

  // Funções de Automação WhatsApp
  const openWhatsApp = (phone: string, message: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleNotifyBalance = (record: FinancialRecord) => {
    const balance = record.totalBudget - record.paidAmount;
    const msg = `Olá ${record.patientName}, aqui é da SorrisoDigital. 🦷\n\nSegue o resumo financeiro do seu tratamento:\n\n💰 Valor Total: R$ ${record.totalBudget.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n✅ Valor Pago: R$ ${record.paidAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n📌 Saldo Pendente: R$ ${balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n\nQualquer dúvida, estamos à disposição!`;
    openWhatsApp(record.phone, msg);
  };

  const handleNotifyOverdue = (record: FinancialRecord) => {
    const balance = record.totalBudget - record.paidAmount;
    const msg = `Olá ${record.patientName}, tudo bem?\n\nNotamos que o pagamento referente ao seu tratamento (vencimento em ${record.dueDate}) ainda não foi identificado em nosso sistema. 🧐\n\nSaldo em aberto: R$ ${balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}\n\nPodemos ajudar com a emissão de um novo boleto ou chave Pix?`;
    openWhatsApp(record.phone, msg);
  };

  const handleRemindInstallment = (record: FinancialRecord) => {
    const msg = `Olá ${record.patientName}, passando para lembrar que sua próxima parcela do tratamento odontológico vence em breve (${record.dueDate}). 🗓️\n\nManter as parcelas em dia ajuda na continuidade do seu planejamento clínico. Obrigado!`;
    openWhatsApp(record.phone, msg);
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const total = parseFloat(newBudget.totalAmount);
    const initial = parseFloat(newBudget.initialPayment) || 0;

    const newRecord: FinancialRecord = {
      patientId: Date.now(),
      patientName: newBudget.patientName,
      phone: newBudget.phone.replace(/\D/g, ''),
      totalBudget: total,
      paidAmount: initial,
      dueDate: newBudget.dueDate || undefined,
      transactions: initial > 0 ? [{
        id: `t${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        amount: initial,
        method: newBudget.paymentMethod,
        description: newBudget.description || 'Entrada / Início de Tratamento'
      }] : []
    };

    onAddRecord(newRecord);
    setIsBudgetModalOpen(false);
    setNewBudget({ patientName: '', phone: '', totalAmount: '', initialPayment: '', description: '', dueDate: '', paymentMethod: 'Pix' });
  };

  const filteredRecords = records.filter(r => r.patientName.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Acompanhamento Financeiro</h2>
          <p className="text-slate-500 dark:text-slate-400">Controle orçamentos, pagamentos e cobranças automáticas.</p>
        </div>
        <button onClick={() => setIsBudgetModalOpen(true)} className="bg-emerald-500 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 transition-all active:scale-95">
          <Plus size={20} /> Novo Orçamento
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 rounded-xl"><Wallet size={24} /></div>
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Recebido</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1">R$ {totalReceived.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-blue-50 dark:bg-blue-500/10 text-blue-600 rounded-xl"><History size={24} /></div>
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">A Receber Total</p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white mt-1">R$ {totalReceivable.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-red-50 dark:bg-red-500/10 text-red-600 rounded-xl"><AlertCircle size={24} /></div>
            {overdueCount > 0 && <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">{overdueCount} ATRASOS</span>}
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Pendências Críticas</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{overdueCount > 0 ? `${overdueCount} Cobranças` : 'Em dia'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-50 dark:border-slate-800 flex items-center gap-4 bg-slate-50/50 dark:bg-slate-800/50">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input type="text" placeholder="Buscar por paciente..." className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500/20 outline-none dark:text-white" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-50 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <th className="px-6 py-4">Paciente</th>
                    <th className="px-6 py-4">Pago / Total</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  {filteredRecords.map((r) => {
                    const balance = r.totalBudget - r.paidAmount;
                    const isOverdue = r.dueDate && new Date(r.dueDate) < new Date() && balance > 0;
                    return (
                      <tr key={r.patientId} onClick={() => setSelectedPatient(r)} className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors ${selectedPatient?.patientId === r.patientId ? 'bg-emerald-50/50 dark:bg-emerald-500/5' : ''}`}>
                        <td className="px-6 py-4"><span className="font-bold text-sm text-slate-700 dark:text-slate-200 block">{r.patientName}</span><span className="text-[10px] text-slate-400 font-mono">{r.phone}</span></td>
                        <td className="px-6 py-4"><span className="text-sm font-bold text-emerald-600">R$ {r.paidAmount.toLocaleString()}</span><span className="text-[10px] text-slate-400 block">de R$ {r.totalBudget.toLocaleString()}</span></td>
                        <td className="px-6 py-4">{balance === 0 ? <span className="text-[10px] font-bold text-emerald-500 uppercase">Liquidado</span> : isOverdue ? <span className="text-[10px] font-bold text-red-500 uppercase">Atrasado</span> : <span className="text-[10px] font-bold text-blue-500 uppercase">Aberto</span>}</td>
                        <td className="px-6 py-4 text-right"><ChevronRight size={16} className="text-slate-300" /></td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {selectedPatient ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm p-6 animate-in slide-in-from-right-4 duration-300">
              <div className="flex flex-col items-center mb-6">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 flex items-center justify-center text-xl font-bold mb-2">
                  {selectedPatient.patientName.charAt(0)}
                </div>
                <h3 className="font-bold text-slate-800 dark:text-white">{selectedPatient.patientName}</h3>
                <p className="text-xs text-slate-500">{selectedPatient.phone}</p>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">Ações de Cobrança WhatsApp</p>
                <button onClick={() => handleNotifyBalance(selectedPatient)} className="w-full flex items-center gap-3 p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 text-sm font-bold transition-all group">
                  <MessageSquare size={18} className="text-blue-500 group-hover:scale-110 transition-transform" /> Enviar Extrato de Saldo
                </button>
                <button
                  onClick={() => handleNotifyOverdue(selectedPatient)}
                  disabled={!(selectedPatient.dueDate && new Date(selectedPatient.dueDate) < new Date() && (selectedPatient.totalBudget - selectedPatient.paidAmount) > 0)}
                  className="w-full flex items-center gap-3 p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-red-50 dark:hover:bg-red-900/10 text-sm font-bold transition-all group disabled:opacity-40 disabled:grayscale disabled:cursor-not-allowed"
                >
                  <AlertCircle size={18} className="text-red-500 group-hover:scale-110 transition-transform" /> Cobrança de Atraso
                </button>
                <button onClick={() => handleRemindInstallment(selectedPatient)} className="w-full flex items-center gap-3 p-4 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-blue-50 dark:hover:bg-blue-900/10 text-sm font-bold transition-all group">
                  <Calendar size={18} className="text-emerald-500 group-hover:scale-110 transition-transform" /> Lembrar Próxima Parcela
                </button>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Histórico Recente</p>
                <div className="space-y-3">
                  {selectedPatient.transactions.map(t => (
                    <div key={t.id} className="flex justify-between items-center text-xs">
                      <span className="text-slate-500">{t.date}</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">R$ {t.amount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full bg-slate-50 dark:bg-slate-900/40 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center p-8 text-center">
              <DollarSign size={48} className="text-slate-200 dark:text-slate-800 mb-4" />
              <p className="text-sm font-medium text-slate-400">Selecione um paciente para liberar as ações de cobrança automática.</p>
            </div>
          )}
        </div>
      </div>

      {isBudgetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><DollarSign size={20} className="text-emerald-500" /> Novo Plano Financeiro</h3>
              <button onClick={() => setIsBudgetModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveBudget} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input required type="text" placeholder="Nome do Paciente" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none dark:text-white" value={newBudget.patientName} onChange={e => setNewBudget({ ...newBudget, patientName: e.target.value })} />
                <input required type="text" placeholder="WhatsApp (55...)" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none dark:text-white" value={newBudget.phone} onChange={e => setNewBudget({ ...newBudget, phone: e.target.value })} />
                <input required type="number" step="0.01" placeholder="Valor Total (R$)" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none dark:text-white" value={newBudget.totalAmount} onChange={e => setNewBudget({ ...newBudget, totalAmount: e.target.value })} />
                <input type="date" className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none dark:text-white" value={newBudget.dueDate} onChange={e => setNewBudget({ ...newBudget, dueDate: e.target.value })} />
              </div>
              <button type="submit" className="w-full bg-emerald-500 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-emerald-600 transition-all active:scale-95 flex items-center justify-center gap-2"><Check size={20} /> Salvar Orçamento</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancialView;
