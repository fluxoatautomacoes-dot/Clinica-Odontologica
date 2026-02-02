
import React, { useState, useRef, useEffect } from 'react';
import { Send, Smartphone, Check, User, ShieldAlert, Ban, Phone, MoreVertical, Smile } from 'lucide-react';
import { ChatMessage, Appointment, Patient } from '../types';
import { suggestBotResponse } from '../clinicaodontologica/services/gemini';

interface WhatsAppIAViewProps {
  clinicName: string;
  dentistName: string;
  onAddAppointment: (appt: Appointment) => void;
  onBlacklist: (phone: string) => void;
  patients: Patient[];
}

const MessageBubble: React.FC<{ message: ChatMessage; onOptionClick?: (value: string) => void }> = ({ message, onOptionClick }) => {
  const isUser = message.sender === 'user';
  const isNotification = message.type === 'notification';

  if (isNotification) {
    return (
      <div className="flex justify-center my-2 animate-in fade-in zoom-in duration-300">
        <div className="bg-emerald-100 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 px-4 py-2 rounded-full shadow-sm flex items-center gap-2">
          <Smartphone size={12} className="text-emerald-600 dark:text-emerald-400" />
          <p className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-tight">{message.text}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2 duration-300`}>
      <div className={`max-w-[85%] relative shadow-md p-3 ${isUser ? 'bg-[#dcf8c6] rounded-l-xl rounded-br-xl' : 'bg-white rounded-r-xl rounded-bl-xl'}`}>
        <p className="text-sm text-slate-950 whitespace-pre-wrap leading-relaxed font-medium">{message.text}</p>
        <div className="flex justify-end items-center gap-1 mt-1">
          <p className="text-[9px] text-slate-500 font-bold">{message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          {isUser && <Check size={10} className="text-emerald-600" />}
        </div>
      </div>
      {!isUser && message.options && message.options.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-2 max-w-[85%]">
          {message.options.map((opt, idx) => (
            <button
              key={idx}
              onClick={() => onOptionClick?.(opt.value)}
              className="bg-white border border-emerald-500 text-emerald-600 hover:bg-emerald-50 text-[11px] font-bold py-1.5 px-4 rounded-full transition-all shadow-sm active:scale-95"
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const WhatsAppIAView: React.FC<WhatsAppIAViewProps> = ({ clinicName, dentistName, onAddAppointment, onBlacklist, patients }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [offTopicCount, setOffTopicCount] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [awaitingFutureDate, setAwaitingFutureDate] = useState(false);
  const [bookingStep, setBookingStep] = useState<'none' | 'name' | 'confirm'>('none');
  const [tempBooking, setTempBooking] = useState<{ date: string, time: string, name?: string, phone?: string }>({ date: '', time: '' });

  useEffect(() => {
    setMessages([
      {
        id: 'init',
        sender: 'bot',
        text: `Olá! Bem-vindo à ${clinicName}. Sou o assistente especializado em odontologia. Como posso ajudar você hoje?`,
        type: 'buttons',
        timestamp: new Date(),
        options: [
          { label: '🦷 Agendar Consulta', value: 'START_BOOKING' },
          { label: '👩‍💼 Falar com Atendente', value: 'TALK_TO_HUMAN' }
        ]
      }
    ]);
  }, [clinicName]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const notifyStaff = (patientName: string, date: string, time: string) => {
    const notification: ChatMessage = {
      id: `notif-${Date.now()}`,
      sender: 'bot',
      text: `Notificação enviada: Gestor e Auxiliar avisados via WhatsApp! ✅`,
      type: 'notification',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, notification]);
    console.log(`[SIMULAÇÃO WHATSAPP] Notificando Gestor e Auxiliar sobre novo agendamento de ${patientName} para ${date} às ${time}`);
  };

  const handleOptionClick = (value: string) => {
    if (isBlocked) return;

    if (value === 'START_BOOKING') {
      const today = new Date();
      const options = [];
      for (let i = 1; i <= 3; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dateStr = date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        options.push({ label: `${dateStr} às 09:00`, value: `BOOK_${date.toISOString()}_09:00` });
      }

      options.push({ label: '📅 Outra Data (Futura)', value: 'FUTURE_DATE' });

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'bot',
        text: "Ótimo! Temos estes horários disponíveis para as datas mais próximas. Se preferir, você também pode escolher uma data futura.",
        type: 'buttons',
        timestamp: new Date(),
        options
      }]);
    } else if (value === 'FUTURE_DATE') {
      setAwaitingFutureDate(true);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'bot',
        text: "Por favor, digite a data que você deseja agendar (Ex: 15/05/2024 às 14:00).",
        type: 'text',
        timestamp: new Date()
      }]);
    } else if (value === 'TALK_TO_HUMAN') {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'bot',
        text: "Entendido. Um de nossos atendentes entrará em contato com você em breve por este número. Como posso ajudar com algo mais enquanto isso?",
        type: 'text',
        timestamp: new Date()
      }]);
      const notification: ChatMessage = {
        id: `notif-${Date.now()}`,
        sender: 'bot',
        text: `Notificação: Cliente solicitou atendimento humano via WhatsApp! 👩‍💼`,
        type: 'notification',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, notification]);
      console.log(`[SIMULAÇÃO WHATSAPP] Notificando equipe sobre solicitação de atendimento humano.`);
    } else if (value.startsWith('BOOK_')) {
      const [_, fullDate, time] = value.split('_');
      setTempBooking({ date: fullDate, time: time });
      setBookingStep('name');
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'bot',
        text: "Para concluir seu agendamento, por favor me informe seu **Nome Completo**.",
        type: 'text',
        timestamp: new Date()
      }]);
    } else {
      processResponse(value);
    }
  };

  const processResponse = async (text: string) => {
    if (isBlocked) return;
    setIsTyping(true);

    if (awaitingFutureDate) {
      setAwaitingFutureDate(false);
      setTempBooking({ date: new Date().toISOString(), time: '14:00' });
      setBookingStep('name');
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'bot',
        text: `Entendido! Você solicitou: "${text}". Para concluir o registro, por favor informe seu **Nome Completo**.`,
        type: 'text',
        timestamp: new Date()
      }]);
      setIsTyping(false);
      return;
    }

    if (bookingStep === 'name') {
      const dateObj = new Date(tempBooking.date);
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;

      const userPhone = "(11) 98822-1122"; // Simulação: capturado do contato WhatsApp

      const newAppt: Appointment = {
        id: Date.now().toString(),
        patientName: text,
        patientPhone: userPhone,
        service: 'Consulta Inicial',
        date: dateStr,
        time: tempBooking.time,
        status: 'pending',
        type: 'WhatsApp'
      };

      onAddAppointment(newAppt);
      setBookingStep('none');
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'bot',
        text: `Perfeito, ${text.split(' ')[0]}! Seu agendamento foi confirmado para o dia ${dateObj.toLocaleDateString('pt-BR')} às ${tempBooking.time}. Utilizamos o seu número de contato para o cadastro. Enviamos uma notificação para nossa equipe. ✅`,
        type: 'text',
        timestamp: new Date()
      }]);
      notifyStaff(text, dateStr, tempBooking.time);
      setIsTyping(false);
      return;
    }

    try {
      const result = await suggestBotResponse(text, clinicName, dentistName);

      if (result.isOffTopic) {
        const nextCount = offTopicCount + 1;
        setOffTopicCount(nextCount);

        if (nextCount >= 2) {
          setIsBlocked(true);
          const terminationMsg: ChatMessage = {
            id: Date.now().toString(),
            sender: 'bot',
            text: "⚠️ ATENDIMENTO ENCERRADO: Identificamos insistência em assuntos fora do contexto odontológico. Este contato foi restrito para garantir a qualidade de nossos serviços. Para falar com um atendente humano, ligue diretamente para a clínica.",
            type: 'text',
            timestamp: new Date()
          };
          setMessages(prev => [...prev, terminationMsg]);
          onBlacklist("(11) 99999-0000"); // Simulação de contato atual
          setIsTyping(false);
          return;
        }
      } else {
        setOffTopicCount(0);
      }

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        sender: 'bot',
        text: result.data || result.fallback,
        type: 'text',
        timestamp: new Date()
      }]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isBlocked) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), sender: 'user', text: input, type: 'text', timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    const t = input;
    setInput('');
    processResponse(t);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 h-[calc(100vh-120px)]">
      <div className="xl:col-span-4 space-y-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <Smartphone size={20} className="text-emerald-500" /> Moderação e Persona
          </h3>
          <div className="space-y-4">
            <div className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${offTopicCount > 0 ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-500'}`}>
              <ShieldAlert size={20} />
              <div>
                <p className="text-xs font-bold uppercase">Avisos de Contexto</p>
                <p className="text-[10px] font-medium">{offTopicCount} / 2 tentativas</p>
              </div>
            </div>
            {isBlocked && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 p-4 rounded-xl text-red-700 dark:text-red-400 flex items-center gap-3 animate-pulse">
                <Ban size={20} />
                <div>
                  <p className="text-xs font-bold uppercase">Contato Restrito</p>
                  <p className="text-[10px]">Movido para a Lista Negra da clínica.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="xl:col-span-8 bg-slate-100 dark:bg-slate-800 rounded-[2.5rem] p-4 flex justify-center items-center border border-slate-200 dark:border-slate-700">
        <div className="bg-white w-full max-w-[380px] h-[650px] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border-[8px] border-slate-900 relative">
          <div className="bg-[#075e54] p-4 pt-8 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
                <img src={`https://ui-avatars.com/api/?name=${dentistName}&background=10b981&color=fff`} alt="Avatar" />
              </div>
              <div>
                <p className="font-bold text-sm truncate">{clinicName} 🦷</p>
                <p className="text-[10px] opacity-80">{isBlocked ? 'atendimento encerrado' : 'online'}</p>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#e5ddd5]" style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")' }}>
            {messages.map(m => <MessageBubble key={m.id} message={m} onOptionClick={handleOptionClick} />)}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white rounded-xl p-3 shadow-sm flex gap-1">
                  <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={handleSubmit} className="p-3 bg-[#f0f0f0] flex items-center gap-2">
            <input
              disabled={isBlocked}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder={isBlocked ? "Bloqueado por Contexto" : "Digite uma mensagem..."}
              className="flex-1 bg-white rounded-full px-4 py-2 text-sm outline-none shadow-sm text-slate-800"
            />
            <button
              type="submit"
              disabled={isBlocked || !input.trim()}
              className={`w-10 h-10 rounded-full text-white flex items-center justify-center transition-all ${isBlocked ? 'bg-slate-300' : 'bg-[#00897b] hover:scale-105 active:scale-95'}`}
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default WhatsAppIAView;
