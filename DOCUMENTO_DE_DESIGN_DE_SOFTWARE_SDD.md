# Documento de Design de Software (SDD)
## Sistema: Manual do Expositor euVou (V03)

---

## 1. Informações Gerais do Documento

| Item | Detalhe |
| :--- | :--- |
| **Nome do Projeto** | Manual do Expositor euVou - V03 |
| **Descrição** | Plataforma SaaS para Gestão Integrada de Expositores, Prestadores de Serviços, Manuais Regulatórios, Autorizações e Projetos de Estandes para Feiras e Eventos. |
| **Versão do Documento** | 3.0.0 |
| **Data da Última Atualização** | Novembro de 2026 |
| **Status** | Aprovado / Em Produção |
| **Arquitetura Base** | Single Page Application (SPA) React 19 + TypeScript + Vite + Tailwind CSS v4 |

---

## 2. Visão Geral do Sistema (System Overview)

### 2.1 Objetivo da Solução
O **Manual do Expositor euVou** é uma plataforma SaaS multi-tenant focada na digitalização, automação e controle operacional de feiras e congressos. A solução centraliza o relacionamento entre **Organizadoras de Eventos**, **Expositores**, **Prestadores de Serviços (Montadoras/Cenografia)** e a **Administração do Centro de Convenções/Eventos**.

### 2.2 Principais Problemas Resolvidos
- Subtituição de arquivos PDF estáticos e manuais impressos por manuais digitais interativos e atualizáveis em tempo real.
- Automação da aprovação de projetos de montagem de estandes (básicos, construídos e especiais).
- Gestão centralizada de credenciamento e autorizações de entrada/trabalho.
- Controle financeiro de serviços adicionais, taxas de montagem e multas operacionais.
- Emissão automatizada de relatórios em tempo real (PDF e Excel).

### 2.3 Perfis de Usuários (User Personas & RBAC)

1. **Administrador Geral euVou (Super Admin)**
   - Gerencia a plataforma multi-tenant.
   - Cadastra organizadores/clientes, planos de assinaturas, tabela de preços e usuários do sistema master.
2. **Organizador do Evento (Workspace Admin)**
   - Configura eventos, cria e edita regras do Manual do Expositor.
   - Gerencia expositores contratantes, aprova projetos de estande, valida autorizações e controla relatórios financeiros do evento.
3. **Expositor (Cliente Final do Evento)**
   - Acessa o portal corporativo ou público do evento.
   - Consulta regras, contrata serviços adicionais, credencia equipe e cadastra prestadores contratados.
4. **Prestador de Serviço / Montadora**
   - Submete projetos arquitetônicos de estande para avaliação técnica.
   - Envia documentação obrigatória (ART/RRT, projeto elétrico, seguro de responsabilidade civil).
5. **Visitante / Consulta Pública (Portal Público)**
   - Consulta informações gerais do manual do expositor via URL amigável (`/portal/:slug`).

---

## 3. Arquitetura da Solução (Architectural Design)

### 3.1 Visão Geral da Arquitetura

O sistema é construído como uma **Single Page Application (SPA) responsiva**, modular e fortemente tipada em **TypeScript**, executada sobre o runtime Node.js com empacotador **Vite**.

```
+-------------------------------------------------------------------------------+
|                                 CLIENT SIDE                                   |
|                                                                               |
|  +-------------------------------------------------------------------------+  |
|  |                     React 19 SPA (Main Orchestrator)                    |  |
|  |                                                                         |  |
|  |  +-------------------+  +-------------------+  +---------------------+  |  |
|  |  |   Admin View      |  |  Workspace View   |  |   Portal Público    |  |  |
|  |  |  (Super Admin)    |  |  (Organizador)    |  |  (/portal/:slug)    |  |  |
|  |  +-------------------+  +-------------------+  +---------------------+  |  |
|  |                                                                         |  |
|  |  +-------------------------------------------------------------------+  |  |
|  |  |                    Componentes Funcionais                         |  |  |
|  |  | (Exhibitors, Providers, Manuals, Financial, Authorizations, etc.)   |  |  |
|  |  +-------------------------------------------------------------------+  |  |
|  +-------------------------------------------------------------------------+  |
|                                     |                                         |
|      +------------------------------+------------------------------+          |
|      |                              |                              |          |
|  +-------+                     +---------+                    +----------+    |
|  | State |                     | Layout  |                    | Export   |    |
|  | Engine|                     | Theme   |                    | Engines  |    |
|  | Local |                     | Dark/   |                    | jsPDF /  |    |
|  | Store |                     | Light   |                    | XLSX     |    |
|  +-------+                     +---------+                    +----------+    |
+-------------------------------------------------------------------------------+
                                      |
                                      v
+-------------------------------------------------------------------------------+
|                                 SERVER SIDE                                   |
|                                                                               |
|  +-------------------------------------------------------------------------+  |
|  |                  Express API Server / Vite Middleware                   |  |
|  |  - Proxy de Serviços de IA (Google Gemini SDK @google/genai)             |  |
|  |  - Processamento Server-Side e integração segura de Chaves API           |  |
|  +-------------------------------------------------------------------------+  |
+-------------------------------------------------------------------------------+
```

### 3.2 Stack Tecnológica

- **Frontend Core**: React 19, TypeScript (~5.8), Vite 6.
- **Estilização e UI**: Tailwind CSS v4, Lucide React (Ícones), Clsx, Tailwind Merge.
- **Animações e Transições**: Motion (Framer Motion v12).
- **Editor Rico de Texto**: Quill 2.0 (para edição dos manuais regulatórios).
- **Gráficos e Dashboards**: Recharts.
- **Arrastar e Soltar (Drag & Drop)**: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`.
- **Geração de Documentos**: `jspdf`, `jspdf-autotable`, `xlsx`, `html2canvas`, `modern-screenshot`.
- **Backend / Proxy Middleware**: Express 4, `tsx`, `@google/genai` (SDK Oficial da Google AI).

---

## 4. Estrutura de Módulos e Componentes

### 4.1 Navegação e Roteamento
A navegação principal é gerenciada centralmente em `src/App.tsx` utilizando estado unificado de visão (`view`):
- `landing`: Página de apresentação e conversão do produto SaaS.
- `pricing`: Tabela comparativa de planos e módulos.
- `contact`: Formulário de contato institucional.
- `login`: Autenticação do painel de Super Admin.
- `workspace-login`: Autenticação dos organizadores de eventos.
- `app`: Painel Admin Master (`AdminApp.tsx`).
- `workspace`: Painel da Organizadora do Evento (`WorkspaceApp.tsx`).
- `workspace-client`: Seleção de eventos e visão corporativa do cliente.
- `portal`: Visualização pública do manual para expositores sem login.

### 4.2 Módulos Detalhados

#### A. Painel de Administração Master (`AdminApp.tsx` + `Sidebar.tsx`)
- **Dashboard de Gestão de Clientes**: Visão global dos organizadores contratantes.
- **Gerenciador de Clientes (`Clients.tsx`)**: CRUD de clientes corporativos com suporte a razão social, CNPJ/CPF, Simples Nacional, vinculação a entidades SINDIPROM/ABRACE e planos de assinatura.
- **Usuários Master (`Users.tsx`)**: Controle de acesso da equipe interna euVou.
- **Cadastro de Prestadores**: Gerenciamento de empresas de serviços credenciadas na plataforma.

#### B. Workspace do Organizador (`WorkspaceApp.tsx` + `WorkspaceSidebar.tsx`)
- **Dashboard do Evento (`EventDashboard.tsx`)**: Métricas de aderência dos expositores, status de manuais, projetos enviados e arrecadação de taxas.
- **Wizard de Criação de Evento (`CreateEventWizard.tsx`)**: Passo a passo para novos eventos (datas de montagem, evento e desmontagem, pavilhão, regras gerais).
- **Gestão de Expositores (`ExhibitorManager.tsx` / `WorkspaceClient.tsx`)**:
  - Listagem de estandes e empresas expositoras.
  - Alocação de metragem ($m^2$) e tipo de estande (Básico, Construído, Ilha, Esquina).
  - Controle de envio de ART/RRT e status de liberação.
- **Gestão de Prestadores (`Providers.tsx`)**:
  - **Submenu Lista de Prestadores**: Catálogo de prestadores de serviço com busca, status de homologação e dados de contato.
  - **Submenu Projetos**: Módulo dedicado à **Avaliação de projetos de estande**, permitindo aprovar, reprovar ou solicitar ressalvas em projetos arquitetônicos submetidos por montadoras.
- **Editor de Manuais (`Manuals.tsx` + `QuillEditor.tsx`)**:
  - Criação de capítulos e itens de regulamento.
  - Edição rich text com formatadores personalizados.
  - Configuração de obrigatoriedade e prazos limite por item.
- **Gerenciador de Autorizações (`AuthorizationsManager.tsx`)**:
  - Aprovação de credenciamento de montadores e expositores.
  - Emissão de autorizações de entrada/saída de mercadorias.
- **Módulo Financeiro (`FinancialManager.tsx` + `Payments.tsx`)**:
  - Lançamento de taxas de energia elétrica, limpeza, água e depósito de garantia.
  - Integração visual de métodos de pagamento (PIX, Boleto e Cartão de Crédito).
- **Relatórios (`Reports.tsx`)**:
  - Emissão de relatórios operacionais e financeiros em formato Excel (`.xlsx`) ou PDF formatado.

---

## 5. Modelo de Dados (Data Models & Types)

### 5.1 Entidade Cliente / Organizador (`src/types/client.ts`)

```typescript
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
  
  // Dados Fiscais / Cadastrais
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
  
  // Associação Entidades Setoriais
  associadoSindiprom: boolean;
  associadoAbrace: boolean;
  dataInicioSindiprom?: string;
  dataInicioAbrace?: string;
  
  // Planos e Assinatura
  plan: string;
  plans: Plan[];

  // Contato Principal
  contatoNome: string;
  contatoCargo?: string;
  contatoCelular: string;
  contatoEmail: string;

  // Papéis Operacionais
  isOrganizador: boolean;
  isPrestador: boolean;
  
  logo?: string;
  oficialEmEventos?: string[];
}
```

### 5.2 Entidades de Apoio (`src/types.ts`)

```typescript
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  avatar?: string;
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
```

---

## 6. Design de Interface & Experiência do Usuário (UI/UX)

### 6.1 Sistema de Temas (Dark / Light Mode)
- Suporte nativo a tema escuro/claro com alternância dinâmica em tempo real.
- As preferências são gravadas em `localStorage` sob a chave `euvou_theme` e refletidas na classe `.dark` no elemento raiz do documento (`<html>` / `<body>`).
- Paleta de cores moderna com acento em verde esmeralda (`#00D26A` / `emerald-500`) transmitindo a identidade corporativa euVou.

### 6.2 Componentes de Navegação Dinâmica
- **Barra Lateral Adaptativa (`Sidebar.tsx` / `WorkspaceSidebar.tsx`)**:
  - Suporte a retração/expansão de menu.
  - Submenus retráteis com animação via `motion.div` para os módulos de Prestadores, Relatórios e Configurações.
- **Filtros e Ações Rápidas**:
  - Menus de busca em tempo real com realce de termos.
  - Dropdowns com tratamento de fechamento ao clicar fora (`fixed inset-0 z-40`).

---

## 7. Motores de Integração e Geração de Documentos

### 7.1 Motor de Exportação em PDF
- Utiliza **jspdf** aliado a **jspdf-autotable** e captura visual por **html2canvas** / **modern-screenshot**.
- Permite transformar tabelas de aprovações de estandes e relatórios de prestadores em relatórios impressos prontos para o pavilhão.

### 7.2 Motor de Exportação em Planilhas
- Utiliza a biblioteca **xlsx** (SheetJS) para a exportação direta da listagem de prestadores, relatórios de credenciamento e balanço de aprovações de projetos.

### 7.3 Assistente de Inteligência Artificial Gemini
- Configurado via `@google/genai` no lado do servidor/proxy.
- Capaz de auxiliar organizadores na criação automatizada de cláusulas regulatórias para o Manual do Expositor com base no tipo de evento e pavilhão.

---

## 8. Segurança, Desempenho e Boas Práticas

1. **Isolamento de Estado Multi-Tenant**: Dados específicos de prestadores e projetos de eventos são isolados e indexados por chave de evento e cliente (`provider_projects_eval`, `euvou_theme`, etc.).
2. **Tratamento de Exceções**: Fallbacks visuais gracioso no carregamento da aplicação (`animate-spin` com feedback descritivo).
3. **Semântica e Acessibilidade**: Botões com cursores interativos explicitados (`cursor-pointer`), ícones descritivos e contraste otimizado para visualização em ambientes externos (como pavilhões de feiras).

---

## 9. Guia de Manutenção e Extensão do Projeto

- **Adição de Novos Tipos de Projetos**: Estender a enumeração em `src/components/Providers.tsx`.
- **Inclusão de Novos Módulos de Menu**: Atualizar os arrays de navegação em `WorkspaceSidebar.tsx` e mapear a renderização em `WorkspaceApp.tsx`.
- **Atualização de Estilos**: Utilizar sintaxe Tailwind CSS v4 mantendo sintonia com as variáveis declaradas em `src/index.css`.

---
*Documento de Design de Software gerado automaticamente para o projeto **Manual do Expositor euVou (V03)**.*
