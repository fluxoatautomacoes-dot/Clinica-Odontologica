
export enum View {
  DASHBOARD = 'DASHBOARD',
  WHATSAPP_IA = 'WHATSAPP_IA',
  AGENDA = 'AGENDA',
  PATIENTS = 'PATIENTS',
  FINANCIAL = 'FINANCIAL',
  INVENTORY = 'INVENTORY',
  SETTINGS = 'SETTINGS'
}

export interface Appointment {
  id: string;
  patientName: string;
  patientPhone?: string;
  service: string;
  date: string;
  time: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  type?: string;
  notes?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  type: 'text' | 'buttons' | 'list' | 'notification';
  options?: { label: string; value: string }[];
  timestamp: Date;
}

export interface ClinicalPhoto {
  id: string;
  url: string;
  date: string;
  label: string;
}

export interface Patient {
  id: number | string;
  name: string;
  phone: string;
  lastVisit?: string;
  lastVisitRaw?: Date;
  last_visit?: string;
  status: 'Ok' | 'Pendente' | 'Em Tratamento';
  anamnesis: 'Completa' | 'Pendente' | 'Vencida';
  photo: string;
  npsScore?: number;
  evolutionGallery?: ClinicalPhoto[];
  is_blacklisted?: boolean;
}

export interface StaffContact {
  id: string;
  role: 'Admin' | 'Auxiliar' | 'Dentista';
  name: string;
  phone: string;
  alerts: {
    cancellations: boolean;
    financial: boolean;
    inventory: boolean;
  };
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  method: 'Pix' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Dinheiro' | 'Boleto';
  description: string;
}

export interface FinancialRecord {
  patientId: number;
  patientName: string;
  phone: string; // Adicionado para automação
  totalBudget: number;
  paidAmount: number;
  dueDate?: string;
  transactions: Transaction[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  currentStock: number;
  minStock: number;
  unit: string;
}
