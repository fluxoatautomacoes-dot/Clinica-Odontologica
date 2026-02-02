
import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  X,
  Star,
  Image as ImageIcon,
  History,
  FileText,
  Ban,
  CheckCircle2,
  ChevronRight,
  Smartphone,
  Plus,
  ArrowLeft,
  Calendar,
  Stethoscope,
  Activity,
  ClipboardList
} from 'lucide-react';
import { Patient, ClinicalPhoto } from '../types';

interface PatientsViewProps {
  patients: Patient[];
  onAddPatient: (patient: Partial<Patient>) => void;
  onUpdatePatient: (id: string | number, updates: Partial<Patient>) => void;
}

const PatientRecordModal: React.FC<{ patient: Patient; onClose: () => void }> = ({ patient, onClose }) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-5xl h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border border-slate-200 dark:border-slate-800">
        {/* Header do Prontuário */}
        <header className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-6">
            <img src={patient.photo} className="w-16 h-16 rounded-2xl border-2 border-white shadow-md" alt="" />
            <div>
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{patient.name}</h2>
              <div className="flex gap-4 mt-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Smartphone size={12} /> {patient.phone}
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${patient.is_blacklisted ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-600'}`}>
                  {patient.is_blacklisted ? 'CONTATO RESTRITO' : 'PACIENTE ATIVO'}
                </span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-white dark:hover:bg-slate-700 rounded-full transition-all text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Coluna Esquerda: Anamnese e Dados Rápidos */}
            <div className="space-y-6">
              <div className="bg-slate-50 dark:bg-slate-800/40 p-6 rounded-3xl border border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-sm text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <ClipboardList size={18} className="text-emerald-500" /> Ficha de Anamnese
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                    <span className="text-xs font-medium text-slate-500">Status Geral</span>
                    <span className={`text-xs font-bold ${patient.anamnesis === 'Completa' ? 'text-emerald-500' : 'text-orange-500'}`}>{patient.anamnesis}</span>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Alergias Detectadas</p>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Nenhuma informada pelo paciente.</p>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Medicamentos em Uso</p>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">Paciente nega uso contínuo.</p>
                  </div>
                </div>
              </div>

              <div className="bg-emerald-500 p-6 rounded-3xl text-white shadow-lg shadow-emerald-500/20">
                <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><Star size={18} /> NPS & Fidelidade</h3>
                <p className="text-3xl font-black mb-1">{patient.npsScore || 'N/A'}</p>
                <p className="text-[10px] font-bold opacity-80 uppercase tracking-widest">Score de Satisfação</p>
                <div className="mt-4 pt-4 border-t border-white/20">
                  <p className="text-xs font-medium opacity-90 italic">"Ótimo atendimento, Dra. Amanda foi muito atenciosa."</p>
                </div>
              </div>
            </div>

            {/* Coluna Central/Direita: Galeria e Histórico */}
            <div className="lg:col-span-2 space-y-8">
              {/* Galeria de Evolução */}
              <section>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                    <ImageIcon size={20} className="text-blue-500" /> Galeria de Evolução
                  </h3>
                  <button className="text-blue-500 text-xs font-bold hover:underline flex items-center gap-1">
                    <Plus size={14} /> Adicionar Foto
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {patient.evolutionGallery?.map((photo) => (
                    <div key={photo.id} className="group relative aspect-square rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm cursor-pointer">
                      <img src={photo.url} className="w-full h-full object-cover transition-transform group-hover:scale-110" alt={photo.label} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                        <p className="text-white text-[10px] font-bold">{photo.label}</p>
                        <p className="text-white/70 text-[8px]">{photo.date}</p>
                      </div>
                    </div>
                  ))}
                  <div className="aspect-square rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer gap-2">
                    <Plus size={24} />
                    <span className="text-[10px] font-bold uppercase">Anexar</span>
                  </div>
                </div>
              </section>

              {/* Histórico Clínico */}
              <section>
                <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                  <History size={20} className="text-emerald-500" /> Histórico de Atendimentos
                </h3>
                <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100 dark:before:bg-slate-800">
                  <div className="relative pl-10">
                    <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center text-white ring-4 ring-white dark:ring-slate-900 shadow-sm">
                      <Stethoscope size={12} />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">22 Mai 2024 (Previsto)</span>
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm">Manutenção Ortodôntica</h4>
                      <p className="text-xs text-slate-500 mt-1">Ajuste de arco superior e inferior. Verificação de bandas.</p>
                    </div>
                  </div>
                  <div className="relative pl-10">
                    <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-white ring-4 ring-white dark:ring-slate-900 shadow-sm">
                      <CheckCircle2 size={12} />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{patient.lastVisit}</span>
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm">Profilaxia e Raspagem</h4>
                      <p className="text-xs text-slate-500 mt-1">Procedimento realizado sem intercorrências. Ótima higiene bucal.</p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>

        <footer className="p-8 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-4 bg-slate-50 dark:bg-slate-800/30">
          <button className="px-6 py-3 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors">Imprimir Prontuário</button>
          <button className="bg-emerald-500 text-white px-8 py-3 rounded-2xl font-bold text-sm shadow-lg hover:bg-emerald-600 transition-all active:scale-95">Salvar Evolução</button>
        </footer>
      </div>
    </div>
  );
};

const PatientsView: React.FC<PatientsViewProps> = ({ patients, onAddPatient, onUpdatePatient }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRecordOpen, setIsRecordOpen] = useState(false);
  const [newPatient, setNewPatient] = useState({ name: '', phone: '' });
  const [filterType, setFilterType] = useState<'all' | 'blacklisted'>('all');

  const handleSavePatient = (e: React.FormEvent) => {
    e.preventDefault();
    const created: Partial<Patient> = {
      name: newPatient.name,
      phone: newPatient.phone,
      last_visit: new Date().toISOString().split('T')[0],
      status: 'Ok',
      anamnesis: 'Pendente',
      photo: `https://ui-avatars.com/api/?name=${newPatient.name.replace(' ', '+')}&background=random`,
      is_blacklisted: false
    };
    onAddPatient(created);
    setIsModalOpen(false);
  };

  const toggleBlacklist = (id: number | string, currentStatus: boolean) => {
    onUpdatePatient(id, { is_blacklisted: !currentStatus });
  };

  const filteredPatients = patients.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === 'blacklisted' ? p.is_blacklisted : !p.is_blacklisted;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 animate-in fade-in duration-500 pb-10">
      <div className={`${selectedPatient ? 'xl:col-span-8' : 'xl:col-span-12'} space-y-6`}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Base de Pacientes</h2>
            <p className="text-sm text-slate-500">Gestão de CRM e Moderação.</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setFilterType(filterType === 'all' ? 'blacklisted' : 'all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${filterType === 'blacklisted' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-white text-slate-600 border-slate-200'}`}
            >
              <Ban size={14} /> {filterType === 'blacklisted' ? 'Ver Ativos' : 'Ver Lista Negra'}
            </button>
            <button onClick={() => setIsModalOpen(true)} className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-emerald-600 shadow-lg transition-all active:scale-95"><UserPlus size={18} /> Novo Paciente</button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex items-center gap-4 bg-slate-50/50">
            <div className="relative flex-1"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} /><input type="text" placeholder="Filtrar por nome..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-xl outline-none w-64" /></div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b text-[10px] font-bold text-slate-400 uppercase tracking-widest"><th className="px-6 py-4">Paciente</th><th className="px-6 py-4">Status</th><th className="px-6 py-4">Satisfação</th><th className="px-6 py-4"></th></tr>
              </thead>
              <tbody className="divide-y">
                {filteredPatients.map((p) => (
                  <tr key={p.id} onClick={() => setSelectedPatient(p)} className={`hover:bg-slate-50 cursor-pointer ${selectedPatient?.id === p.id ? 'bg-emerald-50/50' : ''}`}>
                    <td className="px-6 py-4 flex items-center gap-3"><img src={p.photo} className="w-10 h-10 rounded-full" alt="" /><div><span className="font-bold text-slate-700 block">{p.name}</span><span className="text-[10px] text-slate-400">{p.phone}</span></div></td>
                    <td className="px-6 py-4">{p.is_blacklisted ? <span className="bg-red-100 text-red-600 px-2 py-0.5 rounded-full text-[10px] font-bold">RESTRITO</span> : <span className="bg-emerald-100 text-emerald-600 px-2 py-0.5 rounded-full text-[10px] font-bold">ATIVO</span>}</td>
                    <td className="px-6 py-4">{p.npsScore ? <div className="flex items-center gap-1.5"><div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold">{p.npsScore}</div><Star size={10} className="text-amber-400" /></div> : '-'}</td>
                    <td className="px-6 py-4 text-right"><ChevronRight size={18} className="text-slate-300" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedPatient && (
        <div className="xl:col-span-4 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 p-8 sticky top-0">
            <button onClick={() => setSelectedPatient(null)} className="absolute top-6 right-6 p-2 text-slate-400 rounded-full hover:bg-slate-50"><X size={20} /></button>
            <div className="flex flex-col items-center text-center mb-8">
              <img src={selectedPatient.photo} className="w-24 h-24 rounded-full border-4 border-emerald-500/20 mb-4" alt="" />
              <h3 className="font-bold text-xl">{selectedPatient.name}</h3>
              <p className="text-xs text-slate-500">{selectedPatient.phone}</p>
              {selectedPatient.is_blacklisted && <div className="mt-2 bg-red-100 text-red-700 px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-1"><Ban size={10} /> BLOQUEADO PELA IA</div>}
            </div>

            <div className="space-y-3 pt-6 border-t">
              <button onClick={() => toggleBlacklist(selectedPatient.id, selectedPatient.is_blacklisted || false)} className={`w-full py-4 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${selectedPatient.is_blacklisted ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-100'}`}>
                {selectedPatient.is_blacklisted ? <CheckCircle2 size={16} /> : <Ban size={16} />}
                {selectedPatient.is_blacklisted ? 'Remover da Lista Negra' : 'Mover para Lista Negra'}
              </button>
              <button
                onClick={() => setIsRecordOpen(true)}
                className="w-full bg-emerald-500 text-white py-4 rounded-2xl font-bold text-xs hover:bg-emerald-600 transition-all flex items-center justify-center gap-2"
              >
                <FileText size={16} /> Abrir Prontuário
              </button>
            </div>
          </div>
        </div>
      )}

      {isRecordOpen && selectedPatient && (
        <PatientRecordModal patient={selectedPatient} onClose={() => setIsRecordOpen(false)} />
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden">
            <div className="p-8 border-b flex justify-between items-center bg-slate-50"><h3 className="font-bold text-xl flex items-center gap-3"><UserPlus size={20} /> Cadastrar Paciente</h3><button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24} /></button></div>
            <form onSubmit={handleSavePatient} className="p-8 space-y-6">
              <input required type="text" value={newPatient.name} onChange={e => setNewPatient({ ...newPatient, name: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none" placeholder="Nome Completo" />
              <input required type="tel" value={newPatient.phone} onChange={e => setNewPatient({ ...newPatient, phone: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl outline-none" placeholder="(11) 99999-0000" />
              <div className="pt-4 flex gap-4"><button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 font-bold text-slate-500">Cancelar</button><button type="submit" className="flex-1 bg-emerald-500 text-white py-4 rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2"><CheckCircle2 size={20} /> Salvar</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientsView;
