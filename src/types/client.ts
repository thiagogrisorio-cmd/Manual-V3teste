export interface Plan {
  id: string;
  name: string;
  status: 'PAGO' | 'ABERTO' | 'CANCELADO';
  usageTotal: number;
  usageUsed: number;
  expiryDate: string;
}

export interface Client {
  id: string;
  name: string;
  tags: string[];
  color: string;
  active: boolean;
  
  // Dados da empresa
  tipoDocumento: 'CNPJ' | 'CPF' | 'OUTRO DOCUMENTO';
  cnpj: string;
  cpf: string;
  simplesNacional: 'SIM' | 'NÃO';
  nomeFantasia: string;
  razaoSocial: string;
  cep: string;
  endereco: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  pais: string;
  estado: string;
  telefone: string;
  celular: string;
  website: string;
  email: string;
  observacao: string;
  associadoSindiprom: boolean;
  associadoAbrace: boolean;
  dataInicioSindiprom?: string;
  dataInicioAbrace?: string;
  plan: string;
  plans: Plan[];

  // Dados do contato
  contatoNome: string;
  contatoCargo?: string;
  contatoCelular: string;
  contatoEmail: string;

  isOrganizador: boolean;
  isPrestador: boolean;
  
  logo?: string;
  oficialEmEventos?: string[];
}

export const initialClients: Client[] = [
  { 
    id: '1', 
    name: 'Francal Feiras', 
    tags: ['Organizador', 'Prestador'], 
    color: 'indigo', 
    active: true,
    tipoDocumento: 'CNPJ',
    cnpj: '03.161.191/0001-61',
    cpf: '',
    simplesNacional: 'NÃO',
    nomeFantasia: 'Francal Feiras',
    razaoSocial: 'Francal Feiras e Empreendimentos LTDA',
    cep: '00000-000',
    endereco: 'Rua das Feiras',
    numero: '100',
    complemento: '',
    bairro: 'Centro',
    cidade: 'São Paulo',
    pais: 'BR',
    estado: 'SP',
    telefone: '1133333333',
    celular: '11999999999',
    website: 'www.francal.com.br',
    email: 'contato@francal.com.br',
    observacao: '',
    associadoSindiprom: true,
    associadoAbrace: false,
    plan: 'Premium',
    plans: [
      { id: 'p1', name: 'Premium', status: 'PAGO', usageTotal: 50, usageUsed: 20, expiryDate: '2026-12-31' }
    ],
    contatoNome: 'Thiago Lima',
    contatoCelular: '11999999999',
    contatoEmail: 'thiago@francal.com.br',
    isOrganizador: true,
    isPrestador: true
  },
  { 
    id: '2', 
    name: 'Francis', 
    tags: ['Prestador'], 
    color: 'indigo', 
    active: true,
    tipoDocumento: 'CNPJ',
    cnpj: '12.345.678/0001-90',
    cpf: '',
    simplesNacional: 'NÃO',
    nomeFantasia: 'Francis',
    razaoSocial: 'Francis Cosméticos S.A.',
    cep: '11111-111',
    endereco: 'Av. da Beleza',
    numero: '500',
    complemento: 'Bloco A',
    bairro: 'Jardins',
    cidade: 'São Paulo',
    pais: 'BR',
    estado: 'SP',
    telefone: '1122222222',
    celular: '11888888888',
    website: 'www.francis.com.br',
    email: 'contato@francis.com.br',
    observacao: '',
    associadoSindiprom: false,
    associadoAbrace: true,
    plan: 'Basic',
    plans: [
      { id: 'p2', name: 'Basic', status: 'ABERTO', usageTotal: 10, usageUsed: 10, expiryDate: '2026-06-30' }
    ],
    contatoNome: 'João Silva',
    contatoCelular: '11888888888',
    contatoEmail: 'joao@francis.com.br',
    isOrganizador: false,
    isPrestador: true
  },
  {
    id: '3',
    name: 'Tech House Eventos',
    tags: ['Organizador'],
    color: 'emerald',
    active: true,
    tipoDocumento: 'CNPJ',
    cnpj: '99.999.999/0001-01',
    cpf: '',
    simplesNacional: 'SIM',
    nomeFantasia: 'Tech House',
    razaoSocial: 'Tech House Eventos LTDA',
    cep: '01000-000',
    endereco: 'Rua do Evento',
    numero: '10',
    complemento: '',
    bairro: 'Bela Vista',
    cidade: 'São Paulo',
    pais: 'BR',
    estado: 'SP',
    telefone: '1144444444',
    celular: '11988888888',
    website: 'www.techhouse.com.br',
    email: 'contato@techhouse.com.br',
    observacao: 'Cliente teste 1',
    associadoSindiprom: false,
    associadoAbrace: false,
    plan: 'Pro',
    plans: [
      { id: 'p3', name: 'Pro', status: 'PAGO', usageTotal: 20, usageUsed: 5, expiryDate: '2026-12-31' }
    ],
    contatoNome: 'Maria Souza',
    contatoCelular: '11988888888',
    contatoEmail: 'maria@techhouse.com.br',
    isOrganizador: true,
    isPrestador: false
  },
  {
    id: '4',
    name: 'Global Feiras',
    tags: ['Organizador'],
    color: 'blue',
    active: true,
    tipoDocumento: 'CNPJ',
    cnpj: '88.888.888/0001-02',
    cpf: '',
    simplesNacional: 'NÃO',
    nomeFantasia: 'Global Feiras',
    razaoSocial: 'Global Feiras S.A.',
    cep: '02000-000',
    endereco: 'Av. das Feiras',
    numero: '200',
    complemento: '',
    bairro: 'Vila Olímpia',
    cidade: 'São Paulo',
    pais: 'BR',
    estado: 'SP',
    telefone: '1155555555',
    celular: '11977777777',
    website: 'www.globalfeiras.com.br',
    email: 'contato@globalfeiras.com.br',
    observacao: 'Cliente teste 2',
    associadoSindiprom: true,
    associadoAbrace: true,
    plan: 'Premium',
    plans: [
      { id: 'p4', name: 'Premium', status: 'CANCELADO', usageTotal: 50, usageUsed: 50, expiryDate: '2025-12-31' }
    ],
    contatoNome: 'Carlos Santos',
    contatoCelular: '11977777777',
    contatoEmail: 'carlos@globalfeiras.com.br',
    isOrganizador: true,
    isPrestador: false
  }
];
