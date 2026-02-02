
import React, { useState, useEffect, useCallback } from 'react';
// Certifique-se de que o arquivo ./types exporta o enum View e as interfaces corretamente
import {
  View,
  Appointment,
  Patient,
  StaffContact,
  InventoryItem,
  FinancialRecord
} from './types';
import DashboardView from './components/DashboardView';
import WhatsAppIAView from './components/WhatsAppIAView';
import AgendaView from './components/AgendaView';
import PatientsView from './components/PatientsView';
import SettingsView from './components/SettingsView';
import FinancialView from './components/FinancialView';
import InventoryView from './components/InventoryView';
import { supabase } from './lib/supabase';
import { Session } from '@supabase/supabase-js';
import Auth from './components/Auth';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

const App: React.FC = () => {
  // Estados principais
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light');
  const [clinicName, setClinicName] = useState('SorrisoDigital');
  const [dentistName, setDentistName] = useState('Dra. Amanda Silva');
  const [whatsappNumber, setWhatsappNumber] = useState('(11) 99999-8888');

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [staffContacts, setStaffContacts] = useState<StaffContact[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [financialRecords, setFinancialRecords] = useState<FinancialRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Carregar dados do Supabase
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Carregar Agendamentos
      const { data: apptsData } = await supabase
        .from('appointments')
        .select('*')
        .order('date', { ascending: false });
      if (apptsData) setAppointments(apptsData);

      // 2. Carregar Pacientes
      const { data: patientsData } = await supabase
        .from('patients')
        .select('*')
        .order('name');
      if (patientsData) {
        setPatients(patientsData.map(p => ({
          ...p,
          lastVisitRaw: p.last_visit ? new Date(p.last_visit) : undefined
        })));
      }

      // 3. Carregar Configurações
      const { data: settingsData } = await supabase
        .from('settings')
        .select('*')
        .single();
      if (settingsData) {
        setClinicName(settingsData.clinic_name);
        setDentistName(settingsData.dentist_name);
        setWhatsappNumber(settingsData.whatsapp_number);
        setTheme(settingsData.theme);
      }

      // 4. Carregar Equipe
      const { data: staffData } = await supabase
        .from('staff_contacts')
        .select('*');
      if (staffData) setStaffContacts(staffData);

      // 5. Carregar Estoque
      const { data: inventoryData } = await supabase
        .from('inventory_items')
        .select('*')
        .order('name');
      if (inventoryData) setInventoryItems(inventoryData);

      // 6. Carregar Financeiro
      const { data: financialData } = await supabase
        .from('financial_records')
        .select('*, transactions:financial_transactions(*)')
        .order('id', { ascending: false });
      if (financialData) setFinancialRecords(financialData);

    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Supabase Auth and Data Initialization
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchData();
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchData();
    });

    return () => subscription.unsubscribe();
  }, [fetchData]);

  // Realtime Subscriptions
  useEffect(() => {
    if (!session) return;

    const channel = supabase
      .channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, () => fetchData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'patients' }, () => fetchData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => fetchData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory_items' }, () => fetchData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'financial_records' }, () => fetchData())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session, fetchData]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // Lógica de Tema aprimorada
  useEffect(() => {
    const root = window.document.documentElement;

    const applyTheme = () => {
      let isDark = false;
      if (theme === 'dark') {
        isDark = true;
      } else if (theme === 'system') {
        isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      }

      if (isDark) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    applyTheme();

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme();
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [theme]);

  const addAppointment = useCallback(async (appt: Appointment) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...apptWithoutId } = appt;
    const { error } = await supabase
      .from('appointments')
      .insert([apptWithoutId]);

    if (error) console.error('Erro ao salvar agendamento:', error);
    else fetchData();
  }, [fetchData]);

  const updateAppointment = useCallback(async (id: string, updates: Partial<Appointment>) => {
    const { error } = await supabase
      .from('appointments')
      .update(updates)
      .eq('id', id);

    if (error) console.error('Erro ao atualizar agendamento:', error);
    else fetchData();
  }, [fetchData]);

  const addPatient = useCallback(async (patient: Partial<Patient>) => {
    const { error } = await supabase
      .from('patients')
      .insert([patient]);

    if (error) console.error('Erro ao cadastrar paciente:', error);
    else fetchData();
  }, [fetchData]);

  const updatePatient = useCallback(async (id: string | number, updates: Partial<Patient>) => {
    const { error } = await supabase
      .from('patients')
      .update(updates)
      .eq('id', id);

    if (error) console.error('Erro ao atualizar paciente:', error);
    else fetchData();
  }, [fetchData]);

  const blacklistPatient = useCallback(async (phone: string) => {
    const { error } = await supabase
      .from('patients')
      .update({ is_blacklisted: true })
      .eq('phone', phone);

    if (error) console.error('Erro ao negativar paciente:', error);
    else fetchData();
  }, [fetchData]);

  const updateSettings = useCallback(async (updates: any) => {
    const { data: currentSettings } = await supabase.from('settings').select('id').single();
    if (currentSettings) {
      const { error } = await supabase
        .from('settings')
        .update(updates)
        .eq('id', currentSettings.id);
      if (error) console.error('Erro ao atualizar configurações:', error);
      else fetchData();
    }
  }, [fetchData]);

  const addStaffMember = useCallback(async (member: Partial<StaffContact>) => {
    const { error } = await supabase
      .from('staff_contacts')
      .insert([member]);

    if (error) console.error('Erro ao adicionar membro da equipe:', error);
    else fetchData();
  }, [fetchData]);

  const updateStaffMember = useCallback(async (id: string, updates: Partial<StaffContact>) => {
    const { error } = await supabase
      .from('staff_contacts')
      .update(updates)
      .eq('id', id);

    if (error) console.error('Erro ao atualizar membro da equipe:', error);
    else fetchData();
  }, [fetchData]);

  const deleteStaffMember = useCallback(async (id: string) => {
    const { error } = await supabase
      .from('staff_contacts')
      .delete()
      .eq('id', id);

    if (error) console.error('Erro ao deletar membro da equipe:', error);
    else fetchData();
  }, [fetchData]);

  const updateInventoryItem = useCallback(async (id: string, updates: Partial<InventoryItem>) => {
    const { error } = await supabase
      .from('inventory_items')
      .update(updates)
      .eq('id', id);

    if (error) console.error('Erro ao atualizar estoque:', error);
    else fetchData();
  }, [fetchData]);

  const addInventoryItem = useCallback(async (item: Partial<InventoryItem>) => {
    const { error } = await supabase
      .from('inventory_items')
      .insert([item]);

    if (error) console.error('Erro ao cadastrar material:', error);
    else fetchData();
  }, [fetchData]);

  const addFinancialRecord = useCallback(async (record: FinancialRecord) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { transactions, ...recordWithoutTransactions } = record;
    const { data: newRecord, error: recordError } = await supabase
      .from('financial_records')
      .insert([recordWithoutTransactions])
      .select()
      .single();

    if (recordError) {
      console.error('Erro ao criar registro financeiro:', recordError);
      return;
    }

    if (transactions && transactions.length > 0) {
      const transactionsToInsert = transactions.map(t => ({
        ...t,
        record_id: newRecord.id
      }));
      const { error: transError } = await supabase
        .from('financial_transactions')
        .insert(transactionsToInsert);

      if (transError) console.error('Erro ao salvar transações:', transError);
    }

    fetchData();
  }, [fetchData]);

  // Renderização condicional do conteúdo
  const renderContent = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return <DashboardView />;
      case View.WHATSAPP_IA:
        return (
          <WhatsAppIAView
            clinicName={clinicName}
            dentistName={dentistName}
            onAddAppointment={addAppointment}
            onBlacklist={blacklistPatient}
            patients={patients}
          />
        );
      case View.AGENDA:
        return (
          <AgendaView
            appointments={appointments}
            onAddAppointment={addAppointment}
            onUpdateAppointment={updateAppointment}
          />
        );
      case View.PATIENTS:
        return (
          <PatientsView
            patients={patients}
            onAddPatient={addPatient}
            onUpdatePatient={updatePatient}
          />
        );
      case View.FINANCIAL:
        return (
          <FinancialView
            records={financialRecords}
            onAddRecord={addFinancialRecord}
          />
        );
      case View.INVENTORY:
        return (
          <InventoryView
            items={inventoryItems}
            staffContacts={staffContacts}
            onUpdateItem={updateInventoryItem}
            onAddItem={addInventoryItem}
          />
        );
      case View.SETTINGS:
        return (
          <SettingsView
            theme={theme}
            setTheme={setTheme}
            clinicName={clinicName}
            setClinicName={setClinicName}
            dentistName={dentistName}
            setDentistName={setDentistName}
            whatsappNumber={whatsappNumber}
            setWhatsappNumber={setWhatsappNumber}
            staffContacts={staffContacts}
            onAddStaff={addStaffMember}
            onUpdateStaff={updateStaffMember}
            onDeleteStaff={deleteStaffMember}
          />
        );
      default:
        return <DashboardView />;
    }
  };

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="flex h-screen overflow-hidden transition-colors duration-300 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-inter">
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        currentView={currentView}
        onNavigate={setCurrentView}
        onLogout={handleLogout}
        clinicName={clinicName}
      />

      <main className="flex-1 flex flex-col overflow-hidden">
        <Header dentistName={dentistName} />

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50/30 dark:bg-slate-950 transition-colors">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
