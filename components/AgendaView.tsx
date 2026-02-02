
import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  StickyNote,
  PhoneCall,
  CalendarPlus,
  X,
  Check,
  Bell,
  Clock,
  CheckCircle2,
  Smartphone,
  Calendar as CalendarIcon
} from 'lucide-react';
import { Appointment } from '../types';

interface AgendaViewProps {
  appointments: Appointment[];
  onAddAppointment: (appt: Appointment) => void;
  onUpdateAppointment: (id: string, updates: Partial<Appointment>) => void;
}

const ReminderTimeline: React.FC<{ status: string }> = ({ status }) => {
  if (status !== 'confirmed') return null;
  return (
    <div className="mt-3 flex items-center gap-3 bg-white/50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-emerald-100 dark:border-emerald-500/20">
      <div className="flex flex-col items-center">
        <div className="w-5 h-5 bg-emerald-500 text-white rounded-full flex items-center justify-center">
          <Check size={10} strokeWidth={3} />
        </div>
        <div className="w-0.5 h-3 bg-emerald-200 dark:bg-emerald-900"></div>
        <div className="w-5 h-5 border-2 border-emerald-500 text-emerald-500 rounded-full flex items-center justify-center animate-pulse">
          <Clock size={10} strokeWidth={3} />
        </div>
      </div>
      <div className="space-y-2 flex-1">
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">Lembrete 24h</span>
          <span className="text-[9px] bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 px-1.5 py-0.5 rounded flex items-center gap-1">
            <Check size={8} /> Enviado
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase">Lembrete 1h antes</span>
          <span className="text-[9px] text-slate-400 italic">Aguardando horário</span>
        </div>
      </div>
    </div>
  );
};

const AgendaView: React.FC<AgendaViewProps> = ({ appointments, onAddAppointment, onUpdateAppointment }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'month'>('day');
  const [isSyncing, setIsSyncing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAppt, setNewAppt] = useState({ patientName: '', patientPhone: '', service: '', time: '08:00', type: 'Consulta' });
  const dateInputRef = useRef<HTMLInputElement>(null);

  const getLocalDateString = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  useEffect(() => {
    // Simulação de sincronização com Google Agenda
    setIsSyncing(true);
    const timer = setTimeout(() => setIsSyncing(false), 1500);
    return () => clearTimeout(timer);
  }, [appointments]);

  const changeDate = (delta: number) => {
    const next = new Date(currentDate);
    if (viewMode === 'day') {
      next.setDate(next.getDate() + delta);
    } else {
      next.setMonth(next.getMonth() + delta);
    }
    setCurrentDate(next);
  };

  const handleUpdateNotes = (id: string, newNotes: string) => {
    if (newNotes.length > 200) return;
    onUpdateAppointment(id, { notes: newNotes });
  };

  const openNewAppointment = (time?: string, patientName?: string) => {
    setNewAppt({
      patientName: patientName || '',
      patientPhone: '',
      service: '',
      time: time || '08:00',
      type: patientName ? 'Retorno' : 'Consulta'
    });
    setIsModalOpen(true);
  };

  const saveAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Date.now().toString();
    const createdAppt: Appointment = {
      id,
      patientName: newAppt.patientName,
      patientPhone: newAppt.patientPhone,
      service: newAppt.service,
      time: newAppt.time,
      date: getLocalDateString(currentDate),
      status: 'confirmed',
      type: newAppt.type,
      notes: ''
    };
    onAddAppointment(createdAppt);
    setIsModalOpen(false);
  };

  const callWhatsApp = (name: string) => {
    const phoneNumber = "5511999998888";
    const text = encodeURIComponent(`Olá ${name}, aqui é da SorrisoDigital. Tudo bem?`);
    window.open(`https://wa.me/${phoneNumber}?text=${text}`, '_blank');
  };

  const handleTriggerDatePicker = () => {
    const el = dateInputRef.current;
    if (el) {
      try {
        if (el.showPicker) el.showPicker();
        else el.click();
      } catch (e) {
        el.click();
      }
    }
  };

  const formattedDate = currentDate.toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const selectedDateStr = getLocalDateString(currentDate);

  const renderMonthlyView = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const days = [];
    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

    // Empty cells for first week
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 bg-slate-50/50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-800/50"></div>);
    }

    // Days of month
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const dateStr = getLocalDateString(date);
      const hasAppts = appointments.some(a => a.date === dateStr);
      const isToday = getLocalDateString(new Date()) === dateStr;
      const isSelected = selectedDateStr === dateStr;

      days.push(
        <div
          key={d}
          onClick={() => {
            setCurrentDate(date);
            setViewMode('day');
          }}
          className={`h-24 p-2 border border-slate-100 dark:border-slate-800/50 cursor-pointer transition-all hover:bg-emerald-50/30 dark:hover:bg-emerald-500/5 relative group ${isSelected ? 'bg-emerald-50/50 dark:bg-emerald-500/10' : 'bg-white dark:bg-slate-900'
            }`}
        >
          <div className="flex justify-between items-center mb-1">
            <span className={`text-xs font-bold ${isToday ? 'bg-emerald-500 text-white w-6 h-6 rounded-full flex items-center justify-center' : 'text-slate-500 dark:text-slate-400'
              }`}>
              {d}
            </span>
            {hasAppts && (
              <div className="flex gap-0.5">
                {appointments.filter(a => a.date === dateStr).slice(0, 3).map((_, i) => (
                  <div key={i} className="w-1 h-1 rounded-full bg-emerald-500"></div>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-1 overflow-hidden">
            {appointments.filter(a => a.date === dateStr).slice(0, 2).map((a, i) => (
              <p key={i} className="text-[8px] font-bold text-slate-600 dark:text-slate-400 truncate bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">
                {a.time} - {a.patientName}
              </p>
            ))}
            {appointments.filter(a => a.date === dateStr).length > 2 && (
              <p className="text-[7px] text-emerald-600 font-bold ml-1">+{appointments.filter(a => a.date === dateStr).length - 2} mais</p>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden animate-in fade-in zoom-in duration-500">
        <div className="grid grid-cols-7 divide-x divide-slate-100 dark:divide-slate-800 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          {weekDays.map(wd => (
            <div key={wd} className="py-3 text-center text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{wd}</div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 relative pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white capitalize">
              {viewMode === 'day' ? currentDate.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : currentDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
            </h2>
            {isSyncing && (
              <div className="flex items-center gap-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full text-[10px] font-bold animate-pulse">
                <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                SINC. GOOGLE AGENDA
              </div>
            )}
          </div>
          <p className="text-slate-500 dark:text-slate-400">
            {viewMode === 'day' ? 'Gerencie os atendimentos do dia selecionado.' : 'Visão geral de compromissos do mês.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {/* View Toggle */}
          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            <button
              onClick={() => setViewMode('day')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'day' ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Diário
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${viewMode === 'month' ? 'bg-white dark:bg-slate-700 text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
            >
              Mensal
            </button>
          </div>

          <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm">
            <button onClick={() => changeDate(-1)} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <ChevronLeft size={20} className="text-slate-500" />
            </button>

            <div className="relative group">
              <button
                onClick={handleTriggerDatePicker}
                className="px-4 py-2 border-x border-slate-100 dark:border-slate-800 text-sm font-semibold dark:text-slate-300 flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <CalendarIcon size={16} className="text-emerald-500" />
                <span>{viewMode === 'day' ? 'Selecionar Dia' : 'Selecionar Mês'}</span>
              </button>
              <input
                ref={dateInputRef}
                type={viewMode === 'day' ? 'date' : 'month'}
                className="absolute inset-0 opacity-0 w-0 h-0"
                onChange={(e) => {
                  if (e.target.value) {
                    const [y, m, d] = e.target.value.split('-').map(Number);
                    if (viewMode === 'day') {
                      setCurrentDate(new Date(y, m - 1, d));
                    } else {
                      setCurrentDate(new Date(y, m - 1, 1));
                    }
                  }
                }}
              />
            </div>

            <button onClick={() => changeDate(1)} className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <ChevronRight size={20} className="text-slate-500" />
            </button>
          </div>
          <button
            onClick={() => openNewAppointment()}
            className="bg-emerald-500 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold shadow-lg hover:bg-emerald-600 transition-all active:scale-95"
          >
            <Plus size={20} /> Novo Agendamento
          </button>
        </div>
      </div>

      {viewMode === 'day' ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 divide-y divide-slate-100 dark:divide-slate-800">
            {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'].map(hour => {
              const apt = appointments.find(a =>
                a.time.startsWith(hour.split(':')[0]) &&
                a.date === selectedDateStr
              );
              return (
                <div key={hour} className="group flex min-h-[160px]">
                  <div className="w-20 py-6 text-center border-r border-slate-50 dark:border-slate-800 flex-shrink-0">
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-600">{hour}</span>
                  </div>
                  <div className="flex-1 p-4">
                    {apt ? (
                      <div className={`h-full p-5 rounded-2xl border transition-all flex flex-col justify-between ${apt.status === 'confirmed'
                        ? 'bg-emerald-50/20 dark:bg-emerald-500/5 border-emerald-100 dark:border-emerald-500/20 shadow-sm'
                        : 'bg-orange-50/20 dark:bg-orange-500/5 border-orange-100 dark:border-orange-500/20'
                        }`}>
                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-500 uppercase tracking-widest">{apt.type}</p>
                                {apt.status === 'confirmed' && (
                                  <div className="flex items-center gap-1 bg-emerald-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full">
                                    <Bell size={8} /> AUTOMAÇÃO ATIVA
                                  </div>
                                )}
                              </div>
                              <p className="font-bold text-xl text-slate-800 dark:text-white leading-tight">{apt.patientName}</p>
                              <div className="flex items-center gap-4">
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{apt.service} • {apt.time}</p>
                                {apt.patientPhone && (
                                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                                    <Smartphone size={12} /> {apt.patientPhone}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => callWhatsApp(apt.patientName)} className="p-2.5 bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-100 dark:border-emerald-500/20 hover:shadow-md transition-all active:scale-90">
                                <PhoneCall size={18} />
                              </button>
                              <button onClick={() => openNewAppointment(undefined, apt.patientName)} className="p-2.5 bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 rounded-xl border border-blue-100 dark:border-blue-500/20 hover:shadow-md transition-all active:scale-90">
                                <CalendarPlus size={18} />
                              </button>
                            </div>
                          </div>
                          <ReminderTimeline status={apt.status} />
                          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <textarea
                              value={apt.notes || ''}
                              onChange={e => handleUpdateNotes(apt.id, e.target.value)}
                              placeholder="Adicionar observações clínicas..."
                              className="w-full bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-xl p-3 text-[11px] text-slate-700 dark:text-slate-300 outline-none resize-none h-16 transition-all"
                              maxLength={200}
                            />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => openNewAppointment(hour)}
                        className="h-full border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-2xl flex items-center justify-center text-slate-300 dark:text-slate-700 text-sm font-bold group-hover:bg-slate-50 dark:group-hover:bg-slate-800/30 group-hover:border-slate-200 dark:group-hover:border-slate-700 cursor-pointer transition-all gap-2"
                      >
                        <Plus size={18} /> Reservar às {hour}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : renderMonthlyView()}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-xl text-slate-800 dark:text-white flex items-center gap-3">
                <div className="bg-emerald-500 p-2 rounded-xl text-white shadow-lg shadow-emerald-500/20"><CalendarPlus size={20} /></div>
                Agendamento
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"><X size={24} /></button>
            </div>
            <form onSubmit={saveAppointment} className="p-8 space-y-6">
              <input required type="text" value={newAppt.patientName} onChange={e => setNewAppt({ ...newAppt, patientName: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 outline-none dark:text-white" placeholder="Nome do Paciente" />
              <div className="grid grid-cols-2 gap-4">
                <input type="time" value={newAppt.time} onChange={e => setNewAppt({ ...newAppt, time: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white" />
                <select value={newAppt.type} onChange={e => setNewAppt({ ...newAppt, type: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white cursor-pointer">
                  <option>Consulta</option><option>Retorno</option><option>Urgência</option><option>Avaliação</option>
                </select>
              </div>
              <input required type="text" value={newAppt.service} onChange={e => setNewAppt({ ...newAppt, service: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white" placeholder="Serviço (Ex: Limpeza)" />
              <input type="text" value={newAppt.patientPhone} onChange={e => setNewAppt({ ...newAppt, patientPhone: e.target.value })} className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:text-white" placeholder="Telefone do Paciente (Opcional)" />
              <div className="pt-4 flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 bg-emerald-500 text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 active:scale-95"><CheckCircle2 size={20} /> Confirmar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div >
  );
};

export default AgendaView;
