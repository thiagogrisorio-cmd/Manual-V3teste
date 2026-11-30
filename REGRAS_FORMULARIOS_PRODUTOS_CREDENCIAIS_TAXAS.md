# Regras de Negócio — Formulários, Produtos, Credenciais e Taxas Aplicadas

Este documento consolida exclusivamente as regras de negócio, parâmetros de configuração, fórmulas de cálculo, validações, bloqueios e fluxos de cobrança implementados no sistema para os módulos de **Formulários**, **Produtos e Serviços**, **Credenciais** e **Taxas Aplicadas**.

> **Nota de Escopo e Arquitetura:** As regras principais refletem o motor ativo de eventos (`EventSettings.tsx`, `ExhibitorPortal.tsx`, `ExhibitorManager.tsx`, `AuthorizationsManager.tsx`, `FinancialManager.tsx`, `Payments.tsx`, `Providers.tsx`, `CreateEventWizard.tsx`, `PortalApp.tsx`). Nos pontos onde o construtor legado/modelos de manuais (`Manuals.tsx`) define parâmetros adicionais ainda não unificados ao fluxo principal, isso está explicitamente sinalizado.

---

## 1. Regras de Formulários

### 1.1 Modelos / Tipos de Formulário

O sistema disponibiliza **7 tipos de formulário** na configuração de eventos (`EventSettings.tsx`):

| Identificador (`id`) | Nome no Sistema | Finalidade e Comportamento |
| :--- | :--- | :--- |
| `credenciais` | **Credenciais** | Solicitação de credenciais de equipe/expositores sem vínculo obrigatório com prestador externo. |
| `prestador-servico` | **Indicação de prestador de serviço** | Indicação de prestadores com seleção de serviço e exigência de credencial por tipo selecionado. |
| `credenciamento-montadora` | **Credenciamento de Montadora** | Escolha/indicação de montadora (`Montagem/Desmontagem` e `Manutenção`), credenciais e possível taxa de limpeza. |
| `produtos` | **Serviços** | Contratação de serviços adicionais configurados no catálogo do formulário. |
| `produtos_novos` | **Produtos** | Contratação de produtos adicionais configurados no catálogo do formulário. |
| `taxas` | **Taxas** | Formulário dedicado à consulta e emissão/pagamento de taxas obrigatórias. |
| `dados-uploads` | **Dados e Uploads** | Coleta de perguntas customizadas e/ou upload de arquivos, com suporte a fluxo de aprovação manual. |

*(No construtor legado/modelos `Manuals.tsx`, existem adicionalmente os identificadores `indicacao_unico`, `indicacao_varios` e `downloads`.)*

---

### 1.2 Identificação, Tradução, Ordenação e Duplicação

1. **Idiomas e Nome:**
   - O nome em Português (`name.pt`) é **obrigatório** para salvar o formulário.
   - Os nomes em Inglês (`name.en`) e Espanhol (`name.es`) são opcionais, podendo ser preenchidos manualmente ou traduzidos a partir do Português.
2. **Texto de Explicação (`explanationText`):**
   - Configurável em PT, EN e ES; exibido em destaque (bloco de instruções/alerta) acima dos campos quando o expositor abre o formulário no Portal do Expositor.
   - *(No módulo `Manuals.tsx`, há 4 blocos ricos HTML: Texto de Alerta, Explicação, Solicitação e Declaração.)*
3. **Ordenação e Duplicação:**
   - Os formulários suportam reordenação por *Drag & Drop* (`SortableFormItem`), refletindo a ordem de exibição (`01.`, `02.`, ...) para o expositor.
   - A duplicação clona todas as configurações, produtos, credenciais e taxas do formulário original, acrescentando `(Cópia)` / `(Copy)` / `(Copia)` ao título.

---

### 1.3 Prazos, Janela de Acesso ao Manual e Obrigatoriedade

1. **Data Limite do Formulário (`deadline`):**
   - Cada formulário possui uma data limite de preenchimento.
   - **Sobrescrita por Contrato:** Na gestão do contrato do expositor (`ExhibitorManager.tsx`), o administrador pode definir uma data limite individual (`customDeadline`) e ativar/desativar (`enabled`) cada formulário especificamente para aquele contrato.
2. **Janela Global de Acesso (`manualAccessDates`):**
   - Definida por data de abertura (`start`) e data de encerramento (`end`).
   - Fora dessa janela, o acesso de login do expositor é bloqueado no `PortalApp.tsx`, exibindo a `deactivationMessage` configurada.
3. **Obrigatoriedade (`isRequired`):**
   - `true`: **"Sim, é obrigatório"** — aparece com tag/filtro de obrigatório no portal e pode ser vinculado a tarefas do cronograma.
   - `false`: **"Não, é opcional"**.

---

### 1.4 Formato de Preenchimento (`fillFormat`)

Define o ciclo de uso pelo expositor:

| Valor (`fillFormat`) | Rótulo | Regra de Acesso e Reabertura |
| :--- | :--- | :--- |
| `'unico'` | **Preenchimento único** | Após finalizar e enviar uma vez, o expositor **não pode mais acessar/reabrir** o formulário para novas inclusões. |
| `'multiplo'` | **Preenchimento múltiplo** | Após finalizar, o formulário continua permitindo novas submissões para adesão de mais itens. |
| `'desativado'` | **Formulário desativado** | O formulário fica oculto/indisponível para todos os expositores. |

**Declaração de Aceite:** Antes de concluir qualquer formulário no portal (`ExhibitorPortal.tsx`), o expositor precisa marcar obrigatoriamente o aceite `"Declaro estar de acordo"` (`agreed === true`); caso contrário, o botão **Finalizar** permanece bloqueado.

---

### 1.5 Regras de Aprovação e Autorizações (`requiresApproval`)

- Aplicável diretamente na criação de formulários do tipo `dados-uploads`:
  - **`'SIM'`**: Após o envio pelo expositor, a submissão entra com status `PENDING` e exige análise manual do organizador na **Central de Autorizações** (`AuthorizationsManager.tsx`), onde pode ser **Aprovada** (`APPROVED`) ou **Reprovada** (`REJECTED`, com justificativa/motivo).
  - **`'NÃO'`**: Aprovação automática imediata sem fila de moderação.
- **Projetos de Montagem (`projetosConfig`):**
  - Documentos de projeto exigidos (ex.: Planta Baixa, Elétrico/Hidráulico, ART/RRT) aceitam extensões configuráveis dentre `PNG`, `PDF`, `JPEG` e `DWG`.
  - Todo arquivo enviado inicia com status `Aguardando Aprovação` e passa por avaliação (`Aprovado` ou `Reprovado`) na aba **Prestadores > Projetos > Avaliação de projetos** (`Providers.tsx`).

---

### 1.6 Regras de Visibilidade e Ativação por Contrato (`activation`)

| Modo (`activation`) | Regra de Exibição para o Expositor |
| :--- | :--- |
| `'all'` | Exibido automaticamente para **todos** os expositores do evento. |
| `'manual'` | Fica oculto por padrão e exige ativação manual contrato a contrato no painel de expositores (`ExhibitorManager.tsx`). |
| `'tiposMontagem'` | Exibido apenas para contratos cujo **Tipo de Montagem** (`montagemTypes[]`) e/ou **Local** (`locations[]`) correspondam aos itens selecionados no formulário. |

**Regras derivadas de Itens para Contrato (`EventSettings.tsx`):**
- **Locais (`locais`):** Cada local possui o parâmetro `generateProjectRequest` (`Sim`/`Não`) para definir se contratos nesse local exigem envio de projeto.
- **Tipos de Montagem (`tiposMontagem`):** Cada tipo possui:
  - `autoFill`: **"Ativar preenchimentos automáticos"** — habilita preenchimento automático por prestadores oficiais e geração automática de cobranças ligadas àquele tipo de montagem.
  - `generateProjectRequest`: define se aquele tipo de montagem gera solicitação de projeto de estande.

---

### 1.7 Regras Específicas por Tipo de Formulário

1. **Indicação de Prestador de Serviço (`prestador-servico`):**
   - Tipos selecionáveis (`serviceTypes`): `Prestador de serviço`, `Limpeza terceirizada`, `Buffet`, `Comunicação visual`, `Recepcionista`.
   - **Regra de Validação na Criação:** O administrador **não pode concluir** o cadastro do formulário enquanto **todos** os `serviceTypes` selecionados não possuírem pelo menos **1 credencial vinculada** àquele serviço.
2. **Credenciamento de Montadora (`credenciamento-montadora`):**
   - Serviços disponíveis no fluxo: `Montadora Oficial`, `Montadora Terceirizada`, `Montagem própria` (com vínculo de credenciais para `Montagem/Desmontagem` e `Manutenção`).
   - Quando `Montadora Oficial` está habilitada, o formulário exige a seleção de uma ou mais montadoras oficiais oriundas da base global de prestadores (`workspaceProviders` marcadas com `oficialEmEventos`).
   - **Regra de Validação na Criação:** Exige pelo menos **1 credencial configurada** antes de concluir o wizard.
   - No preenchimento pelo expositor, quando o tipo oficial é escolhido, exibe alerta informando que o login/senha da área do prestador é enviado automaticamente aos operadores já cadastrados no banco de dados de Prestadores (e não para o e-mail do contato comercial informado no formulário).
3. **Dados e Uploads (`dados-uploads`):**
   - Upload configurável por `uploadType`: `'PDF'` (apenas PDF), `'Imagem'` (JPEG, PNG) ou `'Ambos'` (PDF, JPEG, PNG).
   - Tamanho máximo por arquivo (`maxWeightMb`): padrão **`5` MB**.
   - Perguntas dinâmicas (`dataFields`) quando `hasDataFields === true`: cada pergunta contém texto em PT/EN/ES, flags `isMandatory` (obrigatório/opcional) e `isActive`, e tipo de resposta (`'text'`, `'textarea'`, `'number'`, `'single_choice'`, `'multiple_choice'`).

---

## 2. Regras de Produtos e Serviços

Aplicam-se aos itens cadastrados dentro de formulários dos tipos `produtos` (**Serviços**) e `produtos_novos` (**Produtos**).

### 2.1 Dados Cadastrais, Status e Unidade de Venda

1. **Identificação e Ativação:**
   - Nome obrigatório em Português (`name.pt`), com suporte a EN e ES.
   - Status (`isActive`): `'sim'` (visível e comercializável) ou `'não'` (inativo).
2. **Unidade de Venda (`saleUnit`):**
   - Opções nativas: `m²` (`sqm`), `und` (`unit`), `kva(s)`, `ponto(s)` (`point(s)` / `punto(s)`), ou `'outro'` (com unidade personalizada em PT/EN/ES).

---

### 2.2 Métodos de Preenchimento e Cálculo de Quantidade (`fillMethod`)

O sistema possui **4 modos de definição de quantidade** no pedido do expositor:

| Método | Comportamento | Parâmetros |
| :--- | :--- | :--- |
| **Manual** | O expositor digita livremente a quantidade desejada (respeitando mínimo e máximo). | `minQty`, `maxQty` |
| **Automático por m²** | Calcula a quantidade automaticamente a partir da metragem (`area`) do contrato do expositor. | `autoQtyPerSqmX`, `autoQtyPerSqmY`, `roundUpRule`, `roundUpThreshold` |
| **Automático por solicitação** | Aplica automaticamente uma quantidade fixa a cada nova submissão do formulário (múltiplos preenchimentos). | `fixedQty` |
| **Automático por evento** | Aplica automaticamente uma quantidade fixa uma única vez por evento (único preenchimento). | `fixedQty` |

#### Fórmula Exata — Automático por m² (`calculateQtyForSim` em `EventSettings.tsx`)

Dada a área do estande $A$ (em m²), o intervalo base $X$ (`autoQtyPerSqmX`, padrão `25`), o multiplicador $Y$ (`autoQtyPerSqmY`, padrão `1`) e a tolerância $T$ (`roundUpThreshold`, em %):

1. Calcula-se a razão e os componentes:
   $$\text{baseRatio} = \frac{A}{X}$$
   $$\text{baseQty} = \lfloor \text{baseRatio} \rfloor$$
   $$\text{remainderRatio} = \text{baseRatio} - \text{baseQty}$$
   $$\text{remainderPercent} = \text{remainderRatio} \times 100$$

2. Aplica-se a regra de arredondamento (`roundUpRule`) para obter `finalFactor`:
   - **`'always'` (Arredondamento para cima — padrão):** Se $\text{remainderRatio} > 0$, então $\text{finalFactor} = \text{baseQty} + 1$; senão $\text{finalFactor} = \text{baseQty}$. *(Ex.: 1 item a cada 25 m² → um estande de 26 m² recebe 2 unidades).*
   - **`'tolerance'` (Tolerância em %):** Se $\text{remainderPercent} > T$, então $\text{finalFactor} = \text{baseQty} + 1$; senão $\text{finalFactor} = \text{baseQty}$. *(Ex.: se $X=25$ e $T=20\%$, apenas sobras acima de 5 m² além do múltiplo somam +1 unidade).*
   - **`'floor'` (Arredondamento para baixo):** $\text{finalFactor} = \text{baseQty}$ (considera apenas múltiplos exatos completos).

3. Quantidade final calculada:
   $$\text{Quantidade Final} = \text{finalFactor} \times Y$$

---

### 2.3 Limites, Sacado, Carrinho e Bloqueio de Credenciais

1. **Quantidade Mínima e Máxima:**
   - `minQty`: quantidade mínima exigida por solicitação.
   - `maxQty`: quantidade máxima permitida por solicitação (quando vazio, não há teto).
2. **Sacado (`payer`):**
   - Define quem recebe a cobrança: `'Expositor'` ou `'Prestador'`.
3. **Fluxo de Cobrança (`individualBilling`):**
   - `'sim, gerar a cobrança ao finalizar o preenchimento'`: gera o título/pedido financeiro imediatamente na conclusão do formulário.
   - `'não, enviar para o carrinho'`: adiciona ao carrinho de compras do portal; o checkout exige aceite da declaração de carrinho (`texts.cartDeclaration`, obrigatória na configuração do evento).
4. **Bloqueio de Impressão de Credenciais (`blockCredentialsIfUnpaid`):**
   - `'sim'`: se houver cobrança desse produto/serviço com pagamento em aberto, o sistema **bloqueia a impressão das credenciais** do expositor/montadora.
   - `'não'`: não impede a impressão das credenciais.
5. **Preços e Descontos de Associados:**
   - Tabela de vigências (`pricings[]`) com data de virada (`date`), valor nacional (`valueBrl`) e valor internacional (`valueIntl`).
   - Suporte a descontos percentuais configuráveis para associados **SINDIPROM (%)** e **ABRACE (%)**, validados por `'CNPJ'` ou `'Carteirinha individual'` (ver Seção 4.2).

*(Parâmetros adicionais existentes no módulo legado `Manuals.tsx`: upload de imagem recomendada `800x800px` para o catálogo, flags granulares de pagamento nacional/internacional por gateway [Itaú, Santander, Cartão, PIX] e ativação de códigos de Centro de Custo — centro de custo, código de orçamento, centro de resultado e código do produto, máx. 20 caracteres cada.)*

---

## 3. Regras de Credenciais

### 3.1 Vínculo com Serviço e Limite de Trocas de Manutenção

1. **Vínculo em Formulários de Prestador / Montadora:**
   - Em `credenciamento-montadora`, as credenciais vinculam-se obrigatoriamente a **`'Montagem/Desmontagem'`** ou **`'Manutenção'`**.
   - Em `prestador-servico`, cada credencial vincula-se a um dos `serviceTypes` selecionados no formulário.
2. **Regra Especial de Manutenção (`maintenanceLimit`):**
   - Define quantas trocas de credencial de manutenção podem ser feitas por empresa montadora para cada expositor atendido.
   - Se configurado como **`0`**: são permitidas **trocas ilimitadas**, com controle operacional realizado manualmente no CAEX.

---

### 3.2 Formatos de Liberação e Cálculo de Quantidade (`format`)

O sistema implementa **6 formatos de liberação de credenciais**:

| Formato (`format`) | Nome | Regra / Fórmula de Quantidade Liberada |
| :--- | :--- | :--- |
| `'free'` | **Credenciais gratuitas** | Sem limite de quantidade; emissão gratuita ilimitada. |
| `'paid'` | **Credenciais pagas** | Não há cota gratuita; **todas** as credenciais inseridas são cobradas ao finalizar o preenchimento (sujeito a `hasMaxLimit`). |
| `'per_m2'` | **Credenciais por m²** | Limite calculado proporcionalmente à metragem total do expositor: $\lfloor \text{totalM2} \times \text{perM2} \rfloor$ (`ExhibitorPortal.tsx`). |
| `'proportional_m2'` | **Proporcionais por faixa de metragem** | Consulta a tabela `areaRanges[]` (`min` m² até `max` m² = `qty` credenciais) para determinar a cota do estande. |
| `'fixed_stand'` | **Quantidade fixa por estande** | Quantidade fixa por contrato: $\text{perStand} \times \text{quantidadeDeContratos}$ (`ExhibitorPortal.tsx`). |
| `'fixed_assembly'` | **Quantidade fixa por tipo de montagem** | Quantidade fixa (`perStand`) atribuída conforme o tipo de montagem do contrato. |

*(No construtor legado `Manuals.tsx`, os modos chamam-se: `Credenciais com custo`, `Credenciais por m²`, `Quantidade fixa por estante`, `Quantidade fixa por evento` e `Credenciais gratuitas`, incluindo campo de `Quantidade máxima de gratuitas` e `Fator de cálculo`.)*

---

### 3.3 Limite Máximo e Regras para Credenciais Excedentes

1. **Teto Máximo (`hasMaxLimit` / `maxLimit`):**
   - Disponível nos formatos `'paid'` e `'per_m2'`. Quando `hasMaxLimit === true`, impõe um limite máximo absoluto (`maxLimit`) de credenciais por expositor, mesmo que pagas ou calculadas por m².
2. **Comportamento ao Atingir a Cota Gratuita/Contratual (`allowExtra`):**
   - Aplicável a todos os formatos exceto `'paid'`:
     - **`'yes'` (Sim):** Permite incluir credenciais acima do limite; as credenciais excedentes passam a ser **cobradas** conforme a Tabela de Preços e descontos configurados na própria credencial.
     - **`'auth'` (Somente com autorização):** Permite solicitar cota extra mediante justificativa; a solicitação é enviada para a **Central de Autorizações** (`AuthorizationsManager.tsx`) com quantidade atual (`currentLimit`), quantidade solicitada (`requestedQty`), justificativa e status (`PENDING` → `APPROVED` ou `REJECTED`).
     - **`'no'` (Não):** Bloqueia novas inclusões acima do limite calculado. No portal (`ExhibitorPortal.tsx`), ao ultrapassar `limitAmount`, exibe aviso de limite máximo atingido e bloqueia o avanço até adequação.

---

### 3.4 Campos, Validações e Cargos da Credencial

1. **Campos Configuráveis por Credencial:**
   - **E-mail (`emailRequired`):** `'none'` (oculto), `'optional'` (exibido e opcional) ou `'required'` (obrigatório com validação de formato de e-mail).
   - **Celular (`phoneRequired`):** `'none'` (oculto), `'optional'` (exibido e opcional) ou `'required'` (obrigatório).
   - *(Em `Manuals.tsx`, há controle individual de Habilitar/Obrigatório para `NOME COMPLETO` [sempre obrigatório], `NOME NA CREDENCIAL`, `CPF/PASSAPORTE` [sempre obrigatório], `EMPRESA` [sempre obrigatório], `EMPRESA NA CREDENCIAL`, `CELULAR`, `E-MAIL` e `FOTO`.)*
2. **Campos Padrão no Preenchimento pelo Expositor (`CredentialFormView` em `ExhibitorPortal.tsx`):**
   - **País:** `Brasil`, `Estados Unidos` ou `Outro`.
   - **Documento:** Se `Brasil` → exige **CPF**; se estrangeiro → exige **Passaporte**.
   - **Nome Completo** (obrigatório) e **Nome para Credencial** (preenchido automaticamente com `Primeiro Nome + Último Sobrenome`, editável).
   - **Cargo:** selecionado dentre os cargos vinculados àquela credencial em `Configurações Avançadas > Cargos das Credenciais` (`settings-advanced-cargos`).
   - **Estado e Cidade:** o campo **Estado** fica desabilitado quando o país selecionado for diferente de `Brasil`.
   - **Upload de Carteirinha Sindiprom/ABRACE:** torna-se **obrigatório por credencial** caso o desconto correspondente esteja ativo com modo `'Carteirinha individual'`.
3. **Controle de Acesso e Modelos de Impressão (presentes em `Manuals.tsx`):**
   - Modelos configuráveis: `Modelo de PDF Online`, `Modelo de PDF Local` e `Modelo de etiqueta` (`NÃO APLICADO`, `Modelo 1`, `Modelo 2`, `Modelo 3`).
   - Controle de acesso da credencial: `Sem controle`, `Quantidade de acessos` (por dia de visitação), `Por data` ou `Data personalizada` (Data + Qtd acessos).

---

## 4. Regras de Taxas Aplicadas, Descontos, Comissões e Financeiro

### 4.1 Taxas Configuráveis por Formulário (`fees`)

Disponíveis em formulários dos tipos **`prestador-servico`**, **`credenciamento-montadora`** (ex.: taxa de limpeza após inclusão de montadora) e **`taxas`**:

| Regra | Opções e Comportamento |
| :--- | :--- |
| **Ativação no Formulário (`hasFee`)** | `true` (`Sim, haverá taxa` / `Sim, gerar taxa`) ou `false` (`Não, sem taxa`). Um formulário pode conter múltiplas taxas em `fees[]`. |
| **Identificação** | Nome obrigatório em PT (`name.pt`), opcional em EN e ES. |
| **Base de Cálculo (`baseType`)** | **`'m2'`** (**M² do estande**: valor unitário multiplicado pela metragem do estande) ou **`'fixed'`** (**Valor fixo por estande**: valor único independente da área). |
| **Sacado / Responsável (`billTo`)** | **`'expositor'`** (cobrança emitida para a empresa expositora) ou **`'montadora'`** (cobrança emitida para a montadora indicada). |
| **Bloqueio de Impressão (`blockPrint`)** | **`true`** (bloqueia a impressão das credenciais de montadora enquanto a taxa estiver em aberto) ou **`false`** (não bloqueia). |
| **Tabela de Preços (`pricings[]`)** | Múltiplas faixas com `date` (data de início/virada da vigência), `valueBrl` (R$) e `valueIntl` (Intl.$). |

---

### 4.2 Regras de Descontos para Associados (SINDIPROM e ABRACE)

Presentes em **Produtos/Serviços**, **Credenciais** (pagas ou com excedente pago) e **Taxas**:

1. **Percentuais Independentes:**
   - `discountSindiprom` (%) e `discountAbrace` (%).
   - Em Credenciais (`EventSettings.tsx`), o desconto SINDIPROM possui flag explícita `hasSindiprom` (`'SIM'` / `'NÃO'`) que limpa o percentual e tipo quando marcada como `'NÃO'`.
2. **Modos de Validação (`discountTypeSindiprom`, `sindipromValidationType`, `discountTypeAbrace`):**
   - **`'CNPJ'`:** Desconto aplicado automaticamente quando o CNPJ da empresa está cadastrado na base da plataforma **euVou** com status **adimplente** junto à associação (SINDIPROM ou ABRACE). No cadastro de clientes (`Clients.tsx`), existem também as flags booleanas `associadoSindiprom` e `associadoAbrace`.
   - **`'Carteirinha individual'`:** Exige obrigatoriamente o **upload da carteirinha** para validar o desconto (em credenciais, é exigido o upload individual em cada credencial incluída; em taxas, é cobrado o upload da carteirinha).

*(No módulo legado `Manuals.tsx`, a seção de Cobrança também prevê campos para `% Desconto SINDIPROM`, `% Desconto Expositor` e `% Desconto Prestador Oficial`.)*

---

### 4.3 Taxas Administrativas, Split e Comissões da Plataforma euVou

Regras financeiras da plataforma identificadas nos módulos de Evento, Wizard de Criação e Gestão Financeira:

| Taxa / Percentual | Valor | Regra de Aplicação e Fonte no Código |
| :--- | :---: | :--- |
| **Taxa Administrativa / Split de Transferência** | **2%** | Descontada automaticamente sobre o valor transferido via split financeiro (`EventSettings.tsx` linha 2202: *"há uma taxa administrativa de 2%"*; `CreateEventWizard.tsx` linha 122: *"desconto automático da taxa de transferência de 2% do valor enviado no split"*). |
| **Agenda de Repasses (Split)** | **2x por semana** | **Atenção à divergência no código:** `CreateEventWizard.tsx` (linha 122) informa repasses às **terças e sextas-feiras**, enquanto `EventSettings.tsx` (linha 2201) informa repasses às **terças e quintas**. |
| **Comissão / Total euVou (Dashboard Financeiro)** | **5%** | Calculada no painel `FinancialManager.tsx` (linhas 97 e 397) como **`5%` sobre o valor total dos pedidos não cancelados** (`totalValue * 0.05`). |
| **Comissão de Vendedores** | **Configurável (%)** | Definida individualmente por vendedor em `EventSettings.tsx > Itens para contrato > Vendedores` para cálculo automático sobre contratos vendidos nos relatórios. |

---

### 4.4 Regras de Cobrança, Parcelamento, Meios de Pagamento e Ajustes Financeiros

1. **Meios de Pagamento:**
   - **No Evento (`EventSettings.tsx`):** `Boleto`, `PIX` e `Cartão de Crédito` habilitáveis individualmente.
   - **No Módulo Global de Pagamentos (`Payments.tsx`):** Suporte configurado para `Pag Seguro`, `Mercado Pago`, `PayPal` e `Split Cielo` (com `Merchant ID`, `Merchant Key` e dados bancários de repasse).
   - **Em `Manuals.tsx`:** Separação entre meios **Nacionais** e **Internacionais** (`Boleto Itaú`, `Boleto Santander`, `Cartão de crédito`, `PIX`).
2. **Parcelamento e Geração de Cobranças por Contrato (`ExhibitorManager.tsx`):**
   - Sequência automática de número de cobrança iniciando em `1000000001`.
   - Permite informar **Valor Total (`totalValue`)**, **Valor de Entrada (`downPayment`)**, **Parcelas** (`À VISTA` ou `1x` a `12x` mensais) e **Primeira Data de Pagamento**.
   - **Fórmula das Parcelas:**
     - Se houver entrada (`downPayment > 0`), gera uma parcela inicial `Entrada` na primeira data informada.
     - O saldo restante $(\text{totalValue} - \text{downPayment})$ é dividido igualmente pelo número de parcelas selecionadas ($\text{installmentValue} = \frac{\text{saldo}}{\text{Qtd Parcelas}}$), com vencimentos mensais subsequentes (`+1 mês` por parcela).
3. **Status de Cobrança (`ExhibitorManager.tsx` e `FinancialManager.tsx`):**
   - `ABERTO`, `PAGO`, `CORTESIA`, `EMPENHO` e `CANCELADO`.
   - Cobranças com status `CANCELADO` são excluídas dos totais consolidados e do cálculo da comissão de 5% em `FinancialManager.tsx`.
4. **Descontos e Acréscimos Manuais no Pedido (`FinancialManager.tsx`):**
   - O administrador pode editar manualmente `discount` (Desconto em R$) e `surcharge` (Acréscimo em R$) em uma cobrança.
   - **Fórmula do Valor Final Líquido:**
     $$\text{Valor Final Líquido} = \text{Valor Original} - \text{Desconto} + \text{Acréscimo}$$
   - Os ajustes permitem ainda seleção de justificativa padrão (ex.: *Cortesia comercial*, *Acordo diretoria*, *Erro de sistema*, *Taxa de atraso*) ou motivo customizado.
