export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  avatar?: string;
}

export interface Client {
  id: string;
  name: string;
  cnpj: string;
  type: 'organizer' | 'provider' | 'exhibitor';
  status: 'active' | 'inactive';
}

export interface Manual {
  id: string;
  name: string;
  status: 'active' | 'inactive';
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: 'pix' | 'boleto' | 'credit_card';
  status: 'active' | 'inactive';
}

export interface Report {
  id: string;
  name: string;
  type: 'finance' | 'general';
  status: 'active' | 'inactive';
}
