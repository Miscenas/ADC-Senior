
export enum Page {
  Dashboard = 'unified-dashboard',
  CreatePetition = 'create-petition',
  MyPetitions = 'my-petitions',
  Jurisprudence = 'jurisprudence',
  Legislation = 'legislation',
  CNJMetadata = 'cnj-metadata',
  LaborCalc = 'labor-calc',
  Deadlines = 'deadlines',
  Hearings = 'hearings',
  Courts = 'courts',
  Plan = 'plan',
  Profile = 'profile',
  AdminPanel = 'admin-panel'
}

export interface User {
  id: string;
  name: string;
  email: string;
  oab?: string;
  oab_number?: string;
  oab_state?: string;
  role: 'admin' | 'user';
  plan: 'free' | 'premium';
  consumption: number;
  tokenUsage: number;
  defaultStyle?: string; // NOVO: Estilo de redação padrão do usuário
}

export interface Party {
  id: string;
  name: string;
  cpf?: string;
  rg?: string;
  address?: string;
  type: 'ativa' | 'passiva';
  isClient?: boolean; // NOVO: Identifica se esta parte específica é o cliente do advogado
}

export interface UploadedFile {
  name: string;
  data: string; // base64
  mime: string;
}

export interface PetitionFormData {
  id: string;
  mode: 'scratch' | 'upload';
  documentCategory?: 'inicial' | 'contestacao' | 'replica' | 'recurso' | 'contrato' | 'outros';
  area?: string;
  actionType?: string;
  court?: string;
  activeParties: Partial<Party>[];
  passiveParties: Partial<Party>[];
  representedParty?: 'active' | 'passive'; // Define quem o advogado representa
  facts: string;
  requests: string;
  theses: string[]; // NOVO: Lista de teses jurídicas selecionadas
  uploadedFiles?: UploadedFile[];
  referenceContent?: string;
  tone?: string; // NOVO: Tom de voz da escrita (Emotivo, Juridiquês, etc)
  generatedContent?: string;
  status: 'draft' | 'generated' | 'completed' | 'filed';
  createdAt: number;
}

export interface AIHistoryItem {
  prompt: string;
  timestamp: number;
}
