
import React, { useState, useEffect, useRef } from 'react';
import { TrendingUp, Calendar, CheckCircle, Clock, Sparkles, DollarSign, Users, ChevronDown, AlertTriangle, Key, Star, HeartPulse } from 'lucide-react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Bar,
  Line,
  ComposedChart,
  Legend
} from 'recharts';
import { getClinicalInsights } from '../clinicaodontologica/services/gemini';

type Granularity = 'day' | 'month' | 'year';

const dataByGranularity = {
  day: [
    { name: '08h', receita: 350, previsao: 400 },
    { name: '10h', receita: 800, previsao: 900 },
    { name: '12h', receita: 150, previsao: 200 },
    { name: '14h', receita: 1200, previsao: 1300 },
    { name: '16h', receita: 450, previsao: 500 },
    { name: '18h', receita: 300, previsao: 350 },
  ],
  month: [
    { name: 'Sem 1', receita: 5500, previsao: 6000 },
    { name: 'Sem 2', receita: 7800, previsao: 8500 },
    { name: 'Sem 3', receita: 6200, previsao: 7000 },
    { name: 'Sem 4', receita: 7800, previsao: 9000 },
  ],
  year: [
    { name: 'Jan', receita: 15400, previsao: 16000 },
    { name: 'Fev', receita: 14200, previsao: 15000 },
    { name: 'Mar', receita: 22800, previsao: 24000 },
    { name: 'Abr', receita: 27300, previsao: 30000 },
    { name: 'Mai', receita: 21500, previsao: 23000 },
    { name: 'Jun', receita: 28900, previsao: 32000 },
  ]
};

const months = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

const years = Array.from({ length: 11 }, (_, i) => 2020 + i);

const StatCard: React.FC<{ title: string; value: string; icon: any; trend: string; color: string }> = ({ title, value, icon: Icon, trend, color }) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all group">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-3 rounded-xl ${color} transition-transform group-hover:scale-110`}>
        <Icon size={24} />
      </div>
      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-1 rounded-full">{trend}</span>
    </div>
    <p className="text-slate-500 dark:text-slate-400 text-sm font-bold">{title}</p>
    <p className="text-2xl font-black text-slate-800 dark:text-white mt-1 tracking-tight">{value}</p>
  </div>
);

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 p-4 border border-slate-100 dark:border-slate-700 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95">
        <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 border-b border-slate-100 dark:border-slate-700 pb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center justify-between gap-6 text-[11px] mb-1.5 last:mb-0">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }}></div>
              <span className="font-bold text-slate-600 dark:text-slate-300">{entry.name}:</span>
            </div>
            <span className="font-black text-slate-800 dark:text-white">
              R$ {entry.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

const DashboardView: React.FC = () => {
  const [granularity, setGranularity] = useState<Granularity>('month');
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const [insights, setInsights] = useState<string[]>([]);
  const [isLoadingInsights, setIsLoadingInsights] = useState(true);
  const [quotaError, setQuotaError] = useState(false);

  const requestController = useRef<number | null>(null);
  const currentData = dataByGranularity[granularity];

  const handleOpenKeySelector = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      window.location.reload();
    }
  };

  useEffect(() => {
    if (requestController.current) clearTimeout(requestController.current);
    requestController.current = window.setTimeout(async () => {
      setIsLoadingInsights(true);
      setQuotaError(false);
      const result = await getClinicalInsights(currentData);
      if (result.success) setInsights(result.data || result.fallback);
      else {
        setInsights(result.fallback);
        if (result.isQuotaExceeded) setQuotaError(true);
      }
      setIsLoadingInsights(false);
    }, 500);
    return () => { if (requestController.current) clearTimeout(requestController.current); };
  }, [granularity, selectedDay, selectedMonth, selectedYear]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-10 font-inter">
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">Dashboard Estratégico</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Análise preditiva e satisfação do paciente.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-1">

            {/* Seletor de Dia */}
            <div className="relative group">
              <select
                value={selectedDay}
                onChange={(e) => { setSelectedDay(parseInt(e.target.value)); setGranularity('day'); }}
                className={`pl-3 pr-10 py-2.5 rounded-xl text-xs font-black outline-none cursor-pointer transition-all border-none focus:ring-0 ${granularity === 'day' ? 'bg-emerald-500 text-white' : 'bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                {Array.from({ length: 31 }, (_, i) => i + 1).map(day => (
                  <option key={day} value={day} className="text-slate-800 bg-white">Dia: {day.toString().padStart(2, '0')}</option>
                ))}
              </select>
              <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${granularity === 'day' ? 'text-white' : 'text-slate-400'}`} />
            </div>

            {/* Seletor de Mês */}
            <div className="relative group">
              <select
                value={selectedMonth}
                onChange={(e) => { setSelectedMonth(parseInt(e.target.value)); setGranularity('month'); }}
                className={`pl-3 pr-10 py-2.5 rounded-xl text-xs font-black outline-none cursor-pointer transition-all border-none focus:ring-0 ${granularity === 'month' ? 'bg-emerald-500 text-white' : 'bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                {months.map((month, idx) => (
                  <option key={month} value={idx} className="text-slate-800 bg-white">Mês: {month}</option>
                ))}
              </select>
              <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${granularity === 'month' ? 'text-white' : 'text-slate-400'}`} />
            </div>

            {/* Seletor de Ano */}
            <div className="relative group">
              <select
                value={selectedYear}
                onChange={(e) => { setSelectedYear(parseInt(e.target.value)); setGranularity('year'); }}
                className={`pl-3 pr-10 py-2.5 rounded-xl text-xs font-black outline-none cursor-pointer transition-all border-none focus:ring-0 ${granularity === 'year' ? 'bg-emerald-500 text-white' : 'bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
              >
                {years.map(year => (
                  <option key={year} value={year} className="text-slate-800 bg-white">Ano: {year}</option>
                ))}
              </select>
              <ChevronDown size={14} className={`absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none ${granularity === 'year' ? 'text-white' : 'text-slate-400'}`} />
            </div>

          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Novos Pacientes" value="46" icon={Users} trend="+18%" color="bg-blue-50 dark:bg-blue-500/10 text-blue-600" />
        <StatCard title="Faturamento Real" value="R$ 27.300" icon={DollarSign} trend="+12%" color="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600" />
        <StatCard title="Previsão Próx. 30d" value="R$ 38.500" icon={TrendingUp} trend="+41%" color="bg-purple-50 dark:bg-purple-500/10 text-purple-600" />
        <StatCard title="NPS (Satisfação)" value="9.4" icon={Star} trend="+0.2" color="bg-amber-50 dark:bg-amber-500/10 text-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-8 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
            <div>
              <h3 className="text-xl font-black text-slate-800 dark:text-white flex items-center gap-2">
                Evolução e Previsão <span className="text-[10px] font-black bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full tracking-widest uppercase">Live</span>
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-bold">Comparativo de receita real vs. agendamentos futuros.</p>
            </div>
            <div className="flex flex-wrap gap-4 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-2 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Real</span>
              <span className="flex items-center gap-2 text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest"><div className="w-3 h-3 border-2 border-emerald-500 bg-white dark:bg-slate-900 rounded-full"></div> Previsão</span>
            </div>
          </div>

          <div className="h-[400px] w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart key={granularity} data={currentData} margin={{ top: 20, right: 30, left: 40, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 800 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 800 }}
                  tickFormatter={(val) => `R$ ${val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val}`}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9', opacity: 0.4 }} />

                <Bar
                  dataKey="receita"
                  name="Receita Real"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  barSize={32}
                  minPointSize={5}
                  isAnimationActive={true}
                />
                <Line
                  type="monotone"
                  dataKey="previsao"
                  name="Previsão de Faturamento"
                  stroke="#059669"
                  strokeWidth={4}
                  strokeDasharray="6 6"
                  dot={{ r: 6, fill: '#fff', strokeWidth: 3, stroke: '#10b981' }}
                  isAnimationActive={true}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* AI Insights Panel */}
        <div className={`rounded-[2.5rem] p-8 text-white relative overflow-hidden flex flex-col justify-between shadow-2xl transition-all duration-500 ${quotaError ? 'bg-gradient-to-br from-amber-900 to-amber-950' : 'bg-gradient-to-br from-emerald-900 to-emerald-950'}`}>
          <div className="absolute top-0 right-0 p-8 opacity-5">
            {quotaError ? <AlertTriangle size={160} /> : <Sparkles size={160} />}
          </div>

          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className={`${quotaError ? 'bg-amber-500' : 'bg-emerald-500'} p-3 rounded-2xl shadow-lg`}>
                {quotaError ? <AlertTriangle size={24} /> : <Sparkles size={24} />}
              </div>
              <div>
                <h3 className="font-black text-xl tracking-tight uppercase">{quotaError ? 'Limite de IA' : 'Gemini Insights'}</h3>
                <p className="text-[10px] text-white/50 font-black uppercase tracking-[0.2em]">Consultoria Estratégica</p>
              </div>
            </div>

            <div className="space-y-5">
              {isLoadingInsights ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white/5 animate-pulse rounded-2xl w-full border border-white/5"></div>)}
                </div>
              ) : (
                <>
                  {quotaError && (
                    <div className="bg-white/10 p-5 rounded-2xl border border-white/10 mb-4 backdrop-blur-sm">
                      <p className="text-xs font-black text-amber-400 mb-2 uppercase tracking-widest">Cota Excedida</p>
                      <p className="text-[11px] opacity-80 leading-relaxed font-bold">
                        A plataforma está em alta demanda. Conecte sua chave própria nas configurações para análise ilimitada.
                      </p>
                    </div>
                  )}
                  {insights.map((insight, idx) => (
                    <div key={idx} className="group flex gap-4 items-start bg-white/5 p-5 rounded-2xl border border-white/5 hover:bg-white/10 transition-all cursor-default hover:translate-x-1">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black border flex-shrink-0 transition-colors ${quotaError ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'}`}>
                        {idx + 1}
                      </div>
                      <p className="text-sm text-white/90 leading-relaxed font-bold">{insight}</p>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          <div className="mt-10 space-y-4">
            <div className="bg-white/10 p-5 rounded-2xl border border-white/10 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-2 text-emerald-400 font-black">
                <HeartPulse size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">Saúde da Clínica</span>
              </div>
              <p className="text-xs opacity-80 leading-relaxed font-bold">Seu faturamento previsto está 41% acima da média. Sugerimos reforçar o estoque de insumos críticos.</p>
            </div>
            {quotaError ? (
              <button
                onClick={handleOpenKeySelector}
                className="bg-amber-500 text-white px-6 py-4 rounded-2xl text-sm font-black hover:bg-amber-400 transition-all w-full shadow-xl flex items-center justify-center gap-3 active:scale-95 uppercase tracking-widest"
              >
                <Key size={18} /> Ativar Chave Premium
              </button>
            ) : (
              <button className="bg-white text-emerald-950 px-6 py-4 rounded-2xl text-sm font-black hover:bg-emerald-50 transition-all w-full shadow-xl active:scale-95 flex items-center justify-center gap-2 uppercase tracking-widest">
                Baixar Relatório em PDF
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
