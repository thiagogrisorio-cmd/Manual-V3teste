import React, { useState, useEffect } from 'react';
import { QuillEditor } from './QuillEditor';
import { Search, Plus, Edit2, Copy, ExternalLink, ChevronRight, CheckCircle2, X, Wand2, ChevronDown, XCircle, ArrowLeft, Check, Loader2, Circle, Trash2, Globe, LogOut, FileText, User, Building2, ShoppingBag, Menu, Clock, Home, ClipboardList, Package, Settings, Download, Mail, PhoneCall, LayoutGrid, List, Bell, ShoppingCart, ChevronLeft, ArrowUp, ArrowDown, GripVertical } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";

export interface Company {
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string;
  endereco: string;
  contato: string;
  email: string;
  telefone: string;
}

export interface DataRequestField {
  id: string;
  type: 'text' | 'single_choice' | 'multiple_choice';
  namePt: string;
  nameEn: string;
  nameEs: string;
  isMandatory: boolean;
  isActive: boolean;
}

export interface DownloadField {
  id: string;
  namePt: string;
  nameEn: string;
  nameEs: string;
  file: File | null;
  isActive: boolean;
}

export interface Credential {
  id: string;
  type: string;
  name: string;
  nameEn: string;
  nameEs: string;
  active: boolean;
  limitCalculation: string;
  calculationFactor: string;
  maxFreeQuantity: string;
  allowAboveLimit: string;
  maxPaidLimit: string;
  sacado: string;
  nationalPayments: any;
  internationalPayments: any;
  enableCostCenter: boolean;
  costCenter: string;
  budgetCode: string;
  resultCenter: string;
  productCode: string;
  pdfOnlineModel: string;
  pdfLocalModel: string;
  labelModel: string;
  fields: any;
  accessControl: string;
  visitationDays: any[];
  visitationDates: any[];
  vigencias: any[];
}

const CREDENTIAL_TYPES = [
  'EXPOSITOR', 'ORGANIZADOR', 'PATROCINADOR', 'VISITANTE', 'AGÊNCIA', 'AR COMPRIMIDO', 'ARTISTA',
  'ASSESSORIA DE IMPRENSA', 'ASSISTÊNCIA TÉCNICA', 'AUDIO VISUAL', 'AUDITORIA', 'BRIGADA DE INCÊNDIO',
  'BUFFET', 'COLETOR DE DADOS', 'COMUNICAÇÃO VISUAL', 'DECORAÇÃO', 'ELÉTRICA', 'ESTACIONAMENTO',
  'FISCALIZAÇÃO', 'FOTÓGRAFO', 'HIDRÁULICA', 'INFORMATICA', 'LIMPEZA ESPECIALIZADA', 'LOCADORA',
  'MODELO', 'MONTADORA', 'MOVIMENTAÇÃO DE CARGA', 'OUTRO', 'PAISAGISMO', 'PRESTADOR DE SERVIÇO',
  'RECEPÇÃO', 'SEGURANÇA OFICIAL', 'SERVIÇO DE LIMPEZA DE ESTANDE', 'SERVIÇO MÉDICO', 'TELEFONIA',
  'TI', 'TRADUTOR/A', 'TRANSPORTADORA', 'VIGILANTE DE ESTANDE', 'VOLUNTÁRIO'
];

const mockCompanies: Company[] = [
  {
    cnpj: '03163063000157',
    razaoSocial: 'D.M.4 - DECORAÇÃO E MONTAGENS DE ESTANDES LTDA',
    nomeFantasia: 'D.M.4',
    endereco: 'Rua Galatea, 1571 - Carandiru - São Paulo - SP - 02068000',
    contato: 'Teste',
    email: 'teste@euvou.net.br',
    telefone: '11 999999999'
  },
  {
    cnpj: '12353059000142',
    razaoSocial: 'TECH HOUSE SOLUÇÃO EM EVENTOS LTDA',
    nomeFantasia: 'TECH HOUSE TESTE',
    endereco: 'AV. COPACABANA 17718 DO FORTE BARUERI 06472001 SP',
    contato: 'Willian',
    email: 'willian@euvou.net.br',
    telefone: '11 999999999'
  }
];

export interface ManualsProps {
  initialView?: 'list' | 'checklist' | 'basic_config' | 'themes_images' | 'texts' | 'create' | 'config' | 'success' | 'editForm' | 'manual_view';
}

export const Manuals: React.FC<ManualsProps> = ({ initialView = 'list' }) => {
  const [view, setView] = useState<'list' | 'checklist' | 'basic_config' | 'themes_images' | 'texts' | 'edit_text' | 'create' | 'config' | 'success' | 'editForm' | 'manual_view'>(initialView);
  const [activeTab, setActiveTab] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [translationError, setTranslationError] = useState<string | null>(null);
  const [tempPt, setTempPt] = useState('');
  const [tempEn, setTempEn] = useState('');
  const [tempEs, setTempEs] = useState('');
  
  // Texts States
  const [texts, setTexts] = useState({
    termsPt: '', termsEn: '', termsEs: '',
    passwordExhibitorPt: '', passwordExhibitorEn: '', passwordExhibitorEs: '',
    passwordProviderPt: '', passwordProviderEn: '', passwordProviderEs: '',
    photoLinkExhibitorPt: '', photoLinkExhibitorEn: '', photoLinkExhibitorEs: '',
    photoLinkProviderPt: '', photoLinkProviderEn: '', photoLinkProviderEs: '',
    shoppingCartDeclarationPt: '', shoppingCartDeclarationEn: '', shoppingCartDeclarationEs: '',
    alertPt: '', alertEn: '', alertEs: '',
    explanationPt: '', explanationEn: '', explanationEs: '',
    requestPt: '', requestEn: '', requestEs: '',
    declarationPt: 'Declaro, para os devidos fins, que sou o responsável legal pela contratação dos serviços solicitados neste formulário, na condição de Expositor contratante.\n\nAssumo integral responsabilidade por todas as informações fornecidas, bem como por quaisquer atividades, ações, instalações, produtos, serviços ou ocorrências relacionadas à minha participação no evento.\n\nEstou ciente de que toda e qualquer responsabilidade civil, administrativa ou legal decorrente da minha atuação no evento, incluindo danos materiais ou pessoais a terceiros, é de minha inteira responsabilidade, isentando a organização do evento e seus parceiros de quaisquer ônus ou obrigações decorrentes.\n\nDeclaro ainda estar de acordo com os termos estabelecidos e comprometo-me a cumpri-los integralmente.',
    declarationEn: '',
    declarationEs: ''
  });

  const [checklistStatus, setChecklistStatus] = useState({
    basicConfig: false,
    themesImages: false,
    texts: false,
    forms: false
  });

  // Basic Config States
  const [eventStartDate, setEventStartDate] = useState('');
  const [eventEndDate, setEventEndDate] = useState('');
  const [assemblyStartDate, setAssemblyStartDate] = useState('');
  const [assemblyEndDate, setAssemblyEndDate] = useState('');
  const [disassemblyStartDate, setDisassemblyStartDate] = useState('');
  const [disassemblyEndDate, setDisassemblyEndDate] = useState('');
  const [decorationStartDate, setDecorationStartDate] = useState('');
  const [decorationEndDate, setDecorationEndDate] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [customUrl, setCustomUrl] = useState('');
  const [linkClosingDate, setLinkClosingDate] = useState('');
  const [closingText, setClosingText] = useState('');
  const [contractLocations, setContractLocations] = useState<{name: string, generateProject: boolean}[]>([]);
  const [assemblyTypes, setAssemblyTypes] = useState<Array<{name: string, fillForms: boolean, generateProject: boolean}>>([]);

  // Themes & Images States
  const [mobileImagePt, setMobileImagePt] = useState('');
  const [mobileImageEn, setMobileImageEn] = useState('');
  const [mobileImageEs, setMobileImageEs] = useState('');
  const [desktopImagePt, setDesktopImagePt] = useState('');
  const [desktopImageEn, setDesktopImageEn] = useState('');
  const [desktopImageEs, setDesktopImageEs] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [fontColor, setFontColor] = useState('#000000');

  useEffect(() => {
    if (editingSection) {
      setTempPt(texts[`${editingSection}Pt` as keyof typeof texts] || '');
      setTempEn(texts[`${editingSection}En` as keyof typeof texts] || '');
      setTempEs(texts[`${editingSection}Es` as keyof typeof texts] || '');
    }
  }, [editingSection, texts]);


  const textSections = [
    { id: 'terms', title: 'Termo de aceite do primeiro login' },
    { id: 'passwordExhibitor', title: 'Texto de envio de senha para expositor' },
    { id: 'passwordProvider', title: 'Texto de envio de senha para Prestador' },
    { id: 'photoLinkExhibitor', title: 'Texto de envio de link da foto do expositor' },
    { id: 'photoLinkProvider', title: 'Texto de envio de link da foto do prestador' },
    { id: 'shoppingCartDeclaration', title: 'Declaração do carrinho de compras' }
  ];
  const [manualName, setManualName] = useState('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [enableEnglish, setEnableEnglish] = useState(false);
  const [enableSpanish, setEnableSpanish] = useState(false);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const dragRef = React.useRef(false);
  const [manuals, setManuals] = useState<Array<any>>(() => {
    const saved = localStorage.getItem('manuals_list');
    return saved ? JSON.parse(saved) : [{ name: 'Manual Modelo Francal' }];
  });
  const [editingManualIndex, setEditingManualIndex] = useState<number | null>(null);
  const [itemsConfig, setItemsConfig] = useState<Record<string, any>>({});

  useEffect(() => {
    localStorage.setItem('manuals_list', JSON.stringify(manuals));
  }, [manuals]);

  const handleResetState = () => {
    setManualName('');
    setEditingManualIndex(null);
    setItemsConfig({});
    setChecklistStatus({
      basicConfig: false,
      themesImages: false,
      texts: false,
      forms: false
    });
    setEventStartDate('');
    setEventEndDate('');
    setAssemblyStartDate('');
    setAssemblyEndDate('');
    setDisassemblyStartDate('');
    setDisassemblyEndDate('');
    setDecorationStartDate('');
    setDecorationEndDate('');
    setEventLocation('');
    setSenderEmail('');
    setCustomUrl('');
    setLinkClosingDate('');
    setClosingText('');
    setContractLocations([]);
    setAssemblyTypes([]);
    setMobileImagePt('');
    setMobileImageEn('');
    setMobileImageEs('');
    setDesktopImagePt('');
    setDesktopImageEn('');
    setDesktopImageEs('');
    setBackgroundColor('#ffffff');
    setFontColor('#000000');
    setTexts({
      termsPt: '', termsEn: '', termsEs: '',
      passwordExhibitorPt: '', passwordExhibitorEn: '', passwordExhibitorEs: '',
      passwordProviderPt: '', passwordProviderEn: '', passwordProviderEs: '',
      photoLinkExhibitorPt: '', photoLinkExhibitorEn: '', photoLinkExhibitorEs: '',
      photoLinkProviderPt: '', photoLinkProviderEn: '', photoLinkProviderEs: '',
      shoppingCartDeclarationPt: '', shoppingCartDeclarationEn: '', shoppingCartDeclarationEs: '',
      alertPt: '', alertEn: '', alertEs: '',
      explanationPt: '', explanationEn: '', explanationEs: '',
      requestPt: '', requestEn: '', requestEs: '',
      declarationPt: 'Declaro, para os devidos fins, que sou o responsável legal pela contratação dos serviços solicitados neste formulário, na condição de Expositor contratante.\n\nAssumo integral responsabilidade por todas as informações fornecidas, bem como por quaisquer atividades, ações, instalações, produtos, serviços ou ocorrências relacionadas à minha participação no evento.\n\nEstou ciente de que toda e qualquer responsabilidade civil, administrativa ou legal decorrente da minha atuação no evento, incluindo danos materiais ou pessoais a terceiros, é de minha inteira responsabilidade, isentando a organização do evento e seus parceiros de quaisquer ônus ou obrigações decorrentes.\n\nDeclaro ainda estar de acordo com os termos estabelecidos e comprometo-me a cumpri-los integralmente.',
      declarationEn: '',
      declarationEs: ''
    });
    setSelectedItems([]);
    setEnableEnglish(false);
    setEnableSpanish(false);
    setActiveTab('items');
    setIsMenuOpen(false);
  };

  const handleSaveManual = () => {
    if (manualName.trim()) {
      const manualData = {
        name: manualName,
        checklistStatus,
        eventStartDate,
        eventEndDate,
        assemblyStartDate,
        assemblyEndDate,
        disassemblyStartDate,
        disassemblyEndDate,
        decorationStartDate,
        decorationEndDate,
        eventLocation,
        senderEmail,
        customUrl,
        linkClosingDate,
        closingText,
        contractLocations,
        assemblyTypes,
        mobileImagePt,
        mobileImageEn,
        mobileImageEs,
        desktopImagePt,
        desktopImageEn,
        desktopImageEs,
        backgroundColor,
        fontColor,
        texts,
        selectedItems,
        itemsConfig,
        enableEnglish,
        enableSpanish
      };

      if (editingManualIndex !== null) {
        setManuals(prev => {
          const updated = [...prev];
          updated[editingManualIndex] = manualData;
          return updated;
        });
      } else {
        setManuals(prev => {
          setEditingManualIndex(prev.length);
          return [...prev, manualData];
        });
      }
    }
    setView('success');
  };

  const handleDuplicateManual = (manual: any) => {
    const newManual = { ...manual, name: `${manual.name} (Cópia)` };
    setManuals(prev => [...prev, newManual]);
  };

  const handleEditManual = (manual: any, index: number) => {
    setEditingManualIndex(index);
    setManualName(manual.name);
    setChecklistStatus(manual.checklistStatus || {
      basicConfig: true,
      themesImages: true,
      texts: true,
      forms: true
    });
    setEventStartDate(manual.eventStartDate || '');
    setEventEndDate(manual.eventEndDate || '');
    setAssemblyStartDate(manual.assemblyStartDate || '');
    setAssemblyEndDate(manual.assemblyEndDate || '');
    setDisassemblyStartDate(manual.disassemblyStartDate || '');
    setDisassemblyEndDate(manual.disassemblyEndDate || '');
    setDecorationStartDate(manual.decorationStartDate || '');
    setDecorationEndDate(manual.decorationEndDate || '');
    setEventLocation(manual.eventLocation || '');
    setSenderEmail(manual.senderEmail || '');
    setCustomUrl(manual.customUrl || '');
    setLinkClosingDate(manual.linkClosingDate || '');
    setClosingText(manual.closingText || '');
    setContractLocations(manual.contractLocations || []);
    setAssemblyTypes(manual.assemblyTypes || []);
    setMobileImagePt(manual.mobileImagePt || '');
    setMobileImageEn(manual.mobileImageEn || '');
    setMobileImageEs(manual.mobileImageEs || '');
    setDesktopImagePt(manual.desktopImagePt || '');
    setDesktopImageEn(manual.desktopImageEn || '');
    setDesktopImageEs(manual.desktopImageEs || '');
    setBackgroundColor(manual.backgroundColor || '#ffffff');
    setFontColor(manual.fontColor || '#000000');
    setTexts(manual.texts || {
      termsPt: '', termsEn: '', termsEs: '',
      passwordExhibitorPt: '', passwordExhibitorEn: '', passwordExhibitorEs: '',
      passwordProviderPt: '', passwordProviderEn: '', passwordProviderEs: '',
      photoLinkExhibitorPt: '', photoLinkExhibitorEn: '', photoLinkExhibitorEs: '',
      photoLinkProviderPt: '', photoLinkProviderEn: '', photoLinkProviderEs: '',
      shoppingCartDeclarationPt: '', shoppingCartDeclarationEn: '', shoppingCartDeclarationEs: '',
      alertPt: '', alertEn: '', alertEs: '',
      explanationPt: '', explanationEn: '', explanationEs: '',
      requestPt: '', requestEn: '', requestEs: '',
      declarationPt: 'Declaro, para os devidos fins, que sou o responsável legal pela contratação dos serviços solicitados neste formulário, na condição de Expositor contratante.\n\nAssumo integral responsabilidade por todas as informações fornecidas, bem como por quaisquer atividades, ações, instalações, produtos, serviços ou ocorrências relacionadas à minha participação no evento.\n\nEstou ciente de que toda e qualquer responsabilidade civil, administrativa ou legal decorrente da minha atuação no evento, incluindo danos materiais ou pessoais a terceiros, é de minha inteira responsabilidade, isentando a organização do evento e seus parceiros de quaisquer ônus ou obrigações decorrentes.\n\nDeclaro ainda estar de acordo com os termos estabelecidos e comprometo-me a cumpri-los integralmente.',
      declarationEn: '',
      declarationEs: ''
    });
    setSelectedItems(manual.selectedItems || []);
    setItemsConfig(manual.itemsConfig || {});
    setEnableEnglish(manual.enableEnglish || false);
    setEnableSpanish(manual.enableSpanish || false);
    setView('checklist');
  };

  const handleEnterManual = (manual: any, index: number) => {
    setEditingManualIndex(index);
    setManualName(manual.name);
    setChecklistStatus(manual.checklistStatus || {
      basicConfig: true,
      themesImages: true,
      texts: true,
      forms: true
    });
    setEventStartDate(manual.eventStartDate || '');
    setEventEndDate(manual.eventEndDate || '');
    setAssemblyStartDate(manual.assemblyStartDate || '');
    setAssemblyEndDate(manual.assemblyEndDate || '');
    setDisassemblyStartDate(manual.disassemblyStartDate || '');
    setDisassemblyEndDate(manual.disassemblyEndDate || '');
    setDecorationStartDate(manual.decorationStartDate || '');
    setDecorationEndDate(manual.decorationEndDate || '');
    setEventLocation(manual.eventLocation || '');
    setSenderEmail(manual.senderEmail || '');
    setCustomUrl(manual.customUrl || '');
    setLinkClosingDate(manual.linkClosingDate || '');
    setClosingText(manual.closingText || '');
    setContractLocations(manual.contractLocations || []);
    setAssemblyTypes(manual.assemblyTypes || []);
    setMobileImagePt(manual.mobileImagePt || '');
    setMobileImageEn(manual.mobileImageEn || '');
    setMobileImageEs(manual.mobileImageEs || '');
    setDesktopImagePt(manual.desktopImagePt || '');
    setDesktopImageEn(manual.desktopImageEn || '');
    setDesktopImageEs(manual.desktopImageEs || '');
    setBackgroundColor(manual.backgroundColor || '#ffffff');
    setFontColor(manual.fontColor || '#000000');
    setTexts(manual.texts || {
      termsPt: '', termsEn: '', termsEs: '',
      passwordExhibitorPt: '', passwordExhibitorEn: '', passwordExhibitorEs: '',
      passwordProviderPt: '', passwordProviderEn: '', passwordProviderEs: '',
      photoLinkExhibitorPt: '', photoLinkExhibitorEn: '', photoLinkExhibitorEs: '',
      photoLinkProviderPt: '', photoLinkProviderEn: '', photoLinkProviderEs: '',
      shoppingCartDeclarationPt: '', shoppingCartDeclarationEn: '', shoppingCartDeclarationEs: '',
      alertPt: '', alertEn: '', alertEs: '',
      explanationPt: '', explanationEn: '', explanationEs: '',
      requestPt: '', requestEn: '', requestEs: '',
      declarationPt: 'Declaro, para os devidos fins, que sou o responsável legal pela contratação dos serviços solicitados neste formulário, na condição de Expositor contratante.\n\nAssumo integral responsabilidade por todas as informações fornecidas, bem como por quaisquer atividades, ações, installations, produtos, serviços ou ocorrências relacionadas à minha participação no evento.\n\nEstou ciente de que toda e qualquer responsabilidade civil, administrativa ou legal decorrente da minha atuação no evento, incluindo danos materiais ou pessoais a terceiros, é de minha inteira responsabilidade, isentando a organização do evento e seus parceiros de quaisquer ônus ou obrigações decorrentes.\n\nDeclaro ainda estar de acordo com os termos estabelecidos e comprometo-me a cumpri-los integralmente.',
      declarationEn: '',
      declarationEs: ''
    });
    setSelectedItems(manual.selectedItems || []);
    setItemsConfig(manual.itemsConfig || {});
    setEnableEnglish(manual.enableEnglish || false);
    setEnableSpanish(manual.enableSpanish || false);
    setView('manual_view');
  };

  const handleDeleteManual = (index: number) => {
    setManuals(prev => prev.filter((_, i) => i !== index));
  };
  const [isAddingItems, setIsAddingItems] = useState(false);
  const [editingFormName, setEditingFormName] = useState<string | null>(null);

  // Form Edit States
  const [formTitle, setFormTitle] = useState('');
  const [isEditingFormTitle, setIsEditingFormTitle] = useState(false);
  const [formTitleEn, setFormTitleEn] = useState('');
  const [formTitleEs, setFormTitleEs] = useState('');
  
  const [isMandatory, setIsMandatory] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const [isAuthorizedOnly, setIsAuthorizedOnly] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translatingSectionId, setTranslatingSectionId] = useState<string | null>(null);

  const [canIndicateOther, setCanIndicateOther] = useState(false);
  const [canIndicateSelf, setCanIndicateSelf] = useState(false);
  const [canChooseOfficial, setCanChooseOfficial] = useState(false);
  const [officialCompanies, setOfficialCompanies] = useState<Company[]>([]);
  const [officialServiceType, setOfficialServiceType] = useState('');
  const [officialCompany, setOfficialCompany] = useState('');
  const serviceTypes = ['Limpeza', 'Segurança', 'Montagem', 'Internet', 'Energia Elétrica', 'Mobiliário', 'Paisagismo'];
  const [cnpjSearch, setCnpjSearch] = useState('');
  const [searchedCompany, setSearchedCompany] = useState<Company | null>(null);
  const [isCreatingCompany, setIsCreatingCompany] = useState(false);
  const [newCompany, setNewCompany] = useState<Partial<Company>>({});

  const [isOfficialCompanyOpen, setIsOfficialCompanyOpen] = useState(true);
  const [isCobrancaOpen, setIsCobrancaOpen] = useState(true);
  const [isCobrancaFilled, setIsCobrancaFilled] = useState(false);
  const [savedCobrancas, setSavedCobrancas] = useState<any[]>([]);
  const [isAddingCobranca, setIsAddingCobranca] = useState(false);
  const [isProdutoOpen, setIsProdutoOpen] = useState(true);
  const [isProdutoFilled, setIsProdutoFilled] = useState(false);
  
  // Credenciais States
  const [isCredenciaisOpen, setIsCredenciaisOpen] = useState(true);
  const [isCredenciaisFilled, setIsCredenciaisFilled] = useState(false);
  const [savedCredentials, setSavedCredentials] = useState<Credential[]>([]);
  const [isAddingCredential, setIsAddingCredential] = useState(false);
  const [credentialType, setCredentialType] = useState('EXPOSITOR');
  const [credentialName, setCredentialName] = useState('');
  const [credentialNameEn, setCredentialNameEn] = useState('');
  const [credentialNameEs, setCredentialNameEs] = useState('');
  const [credentialActive, setCredentialActive] = useState(true);
  const [limitCalculation, setLimitCalculation] = useState('Credenciais com custo');
  const [calculationFactor, setCalculationFactor] = useState('');
  const [maxFreeQuantity, setMaxFreeQuantity] = useState('');
  const [allowAboveLimit, setAllowAboveLimit] = useState('NÃO');
  const [maxPaidLimit, setMaxPaidLimit] = useState('');
  const [credentialSacado, setCredentialSacado] = useState('Expositor');
  const [credentialNationalPayments, setCredentialNationalPayments] = useState({
    itau: false,
    santander: false,
    credit: false,
    pix: false
  });
  const [credentialInternationalPayments, setCredentialInternationalPayments] = useState({
    itau: false,
    santander: false,
    credit: false,
    pix: false
  });
  const [credentialEnableCostCenter, setCredentialEnableCostCenter] = useState(false);
  const [credentialCostCenter, setCredentialCostCenter] = useState('');
  const [credentialBudgetCode, setCredentialBudgetCode] = useState('');
  const [credentialResultCenter, setCredentialResultCenter] = useState('');
  const [credentialProductCode, setCredentialProductCode] = useState('');
  const [pdfOnlineModel, setPdfOnlineModel] = useState('NÃO APLICADO');
  const [pdfLocalModel, setPdfLocalModel] = useState('NÃO APLICADO');
  const [labelModel, setLabelModel] = useState('NÃO APLICADO');
  const [credentialFields, setCredentialFields] = useState<Record<string, { enabled: boolean; mandatory: boolean }>>({
    fullName: { enabled: true, mandatory: true },
    nameOnCredential: { enabled: false, mandatory: false },
    cpfPassport: { enabled: true, mandatory: true },
    company: { enabled: true, mandatory: true },
    companyOnCredential: { enabled: false, mandatory: false },
    cellphone: { enabled: false, mandatory: false },
    email: { enabled: false, mandatory: false },
    photo: { enabled: false, mandatory: false }
  });
  const [accessControl, setAccessControl] = useState('Sem controle');
  const [visitationDays, setVisitationDays] = useState<{ day: string, quantity: string }[]>([
    { day: 'Dia 1', quantity: '' },
    { day: 'Dia 2', quantity: '' },
    { day: 'Dia 3', quantity: '' },
    { day: 'Dia 4', quantity: '' }
  ]);
  const [visitationDates, setVisitationDates] = useState<{ date: string, quantity: string }[]>([]);
  const [newVisitationDate, setNewVisitationDate] = useState('');
  const [newVisitationQty, setNewVisitationQty] = useState('');
  
  const [credentialVigencias, setCredentialVigencias] = useState<{ id: string, data: string, valorBRL: string, valorUSD: string, valorEUR: string }[]>([]);
  const [newCredentialVigenciaData, setNewCredentialVigenciaData] = useState('');
  const [newCredentialVigenciaBRL, setNewCredentialVigenciaBRL] = useState('');
  const [newCredentialVigenciaUSD, setNewCredentialVigenciaUSD] = useState('');
  const [newCredentialVigenciaEUR, setNewCredentialVigenciaEUR] = useState('');

  const [cobrancaServiceName, setCobrancaServiceName] = useState('');
  const [cobrancaServiceNameEn, setCobrancaServiceNameEn] = useState('');
  const [cobrancaServiceNameEs, setCobrancaServiceNameEs] = useState('');
  const [produtoServiceName, setProdutoServiceName] = useState('');
  const [produtoServiceNameEn, setProdutoServiceNameEn] = useState('');
  const [produtoServiceNameEs, setProdutoServiceNameEs] = useState('');
  const [cobrancaUnit, setCobrancaUnit] = useState('');
  const [cobrancaUnitEn, setCobrancaUnitEn] = useState('');
  const [cobrancaUnitEs, setCobrancaUnitEs] = useState('');
  const [produtoUnit, setProdutoUnit] = useState('');
  const [produtoUnitEn, setProdutoUnitEn] = useState('');
  const [produtoUnitEs, setProdutoUnitEs] = useState('');
  const [produtoImage, setProdutoImage] = useState<string | null>(null);
  const [savedProducts, setSavedProducts] = useState<any[]>([]);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [savedUploads, setSavedUploads] = useState<any[]>([]);
  const [isAddingUpload, setIsAddingUpload] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(true);
  const [isUploadFilled, setIsUploadFilled] = useState(false);
  const [uploadNamePt, setUploadNamePt] = useState('');
  const [uploadNameEn, setUploadNameEn] = useState('');
  const [uploadNameEs, setUploadNameEs] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadAllowPdf, setUploadAllowPdf] = useState(true);
  const [uploadAllowJpeg, setUploadAllowJpeg] = useState(true);
  const [uploadAllowPng, setUploadAllowPng] = useState(true);
  const [uploadMaxWeight, setUploadMaxWeight] = useState('');
  
  // Data Request States
  const [dataRequestFields, setDataRequestFields] = useState<DataRequestField[]>([]);
  const [isDataRequestOpen, setIsDataRequestOpen] = useState(true);
  const [isDataRequestFilled, setIsDataRequestFilled] = useState(false);
  
  // Downloads States
  const [downloadFields, setDownloadFields] = useState<DownloadField[]>([]);
  const [isDownloadsOpen, setIsDownloadsOpen] = useState(true);
  const [isDownloadsFilled, setIsDownloadsFilled] = useState(false);
  const [produtoAllowPrintWithOpenPayment, setProdutoAllowPrintWithOpenPayment] = useState(false);
  const [produtoMinQuantity, setProdutoMinQuantity] = useState('');
  const [produtoMaxQuantity, setProdutoMaxQuantity] = useState('');
  const [produtoSacado, setProdutoSacado] = useState('Expositor');
  const [produtoNationalPaymentMethods, setProdutoNationalPaymentMethods] = useState({
    itau: false,
    santander: false,
    credit: false,
    pix: false
  });
  const [produtoInternationalPaymentMethods, setProdutoInternationalPaymentMethods] = useState({
    itau: false,
    santander: false,
    credit: false,
    pix: false
  });
  const [produtoEnableCostCenter, setProdutoEnableCostCenter] = useState(false);
  const [produtoCostCenter, setProdutoCostCenter] = useState('');
  const [produtoBudgetCode, setProdutoBudgetCode] = useState('');
  const [produtoResultCenter, setProdutoResultCenter] = useState('');
  const [produtoProductCode, setProdutoProductCode] = useState('');
  const [produtoVigencias, setProdutoVigencias] = useState<{ id: string, data: string, valorBRL: string, valorUSD: string, valorEUR: string }[]>([]);
  const [newProdutoVigenciaData, setNewProdutoVigenciaData] = useState('');
  const [newProdutoVigenciaBRL, setNewProdutoVigenciaBRL] = useState('');
  const [newProdutoVigenciaUSD, setNewProdutoVigenciaUSD] = useState('');
  const [newProdutoVigenciaEUR, setNewProdutoVigenciaEUR] = useState('');
  const [allowPrintWithOpenPayment, setAllowPrintWithOpenPayment] = useState(false);
  const [fillMethod, setFillMethod] = useState('Automático pela metragem');
  const [minQuantity, setMinQuantity] = useState('');
  const [maxQuantity, setMaxQuantity] = useState('');
  const [sacado, setSacado] = useState('Expositor');
  const [nationalPaymentMethods, setNationalPaymentMethods] = useState({
    itau: false,
    santander: false,
    credit: false,
    pix: false
  });
  const [internationalPaymentMethods, setInternationalPaymentMethods] = useState({
    itau: false,
    santander: false,
    credit: false,
    pix: false
  });
  const [enableCostCenter, setEnableCostCenter] = useState(false);
  const [costCenter, setCostCenter] = useState('');
  const [budgetCode, setBudgetCode] = useState('');
  const [resultCenter, setResultCenter] = useState('');
  const [productCode, setProductCode] = useState('');
  const [cobrancaConfigMinMax, setCobrancaConfigMinMax] = useState(false);

  const [vigencias, setVigencias] = useState<{ id: string, data: string, valorBRL: string, valorUSD: string, valorEUR: string }[]>([]);
  const [newVigenciaData, setNewVigenciaData] = useState('');
  const [newVigenciaBRL, setNewVigenciaBRL] = useState('');
  const [newVigenciaUSD, setNewVigenciaUSD] = useState('');
  const [newVigenciaEUR, setNewVigenciaEUR] = useState('');

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    alert: false,
    explanation: false,
    request: false,
    declaration: false
  });

  const titleEnRef = React.useRef<HTMLInputElement>(null);
  const titleEsRef = React.useRef<HTMLInputElement>(null);
  const alertEnRef = React.useRef<HTMLTextAreaElement>(null);
  const alertEsRef = React.useRef<HTMLTextAreaElement>(null);
  const explanationEnRef = React.useRef<HTMLTextAreaElement>(null);
  const explanationEsRef = React.useRef<HTMLTextAreaElement>(null);
  const requestEnRef = React.useRef<HTMLTextAreaElement>(null);
  const requestEsRef = React.useRef<HTMLTextAreaElement>(null);
  const declarationEnRef = React.useRef<HTMLTextAreaElement>(null);
  const declarationEsRef = React.useRef<HTMLTextAreaElement>(null);

  const [alertTextPt, setAlertTextPt] = useState('');
  const [alertTextEn, setAlertTextEn] = useState('');
  const [alertTextEs, setAlertTextEs] = useState('');

  const [explanationTextPt, setExplanationTextPt] = useState('');
  const [explanationTextEn, setExplanationTextEn] = useState('');
  const [explanationTextEs, setExplanationTextEs] = useState('');

  const [requestTextPt, setRequestTextPt] = useState('');
  const [requestTextEn, setRequestTextEn] = useState('');
  const [requestTextEs, setRequestTextEs] = useState('');

  const [declarationTextPt, setDeclarationTextPt] = useState('Declaro, para os devidos fins, que sou o responsável legal pela contratação dos serviços solicitados neste formulário, na condição de Expositor contratante.\n\nAssumo integral responsabilidade por todas as informações fornecidas, bem como por quaisquer atividades, ações, instalações, produtos, serviços ou ocorrências relacionadas à minha participação no evento.\n\nEstou ciente de que toda e qualquer responsabilidade civil, administrativa ou legal decorrente da minha atuação no evento, incluindo danos materiais ou pessoais a terceiros, é de minha inteira responsabilidade, isentando a organização do evento e seus parceiros de quaisquer ônus ou obrigações decorrentes.\n\nDeclaro ainda estar de acordo com os termos estabelecidos e comprometo-me a cumpri-los integralmente.');
  const [declarationTextEn, setDeclarationTextEn] = useState('');
  const [declarationTextEs, setDeclarationTextEs] = useState('');

  const [deadlineDate, setDeadlineDate] = useState('');
  const [isInitialDeadlineSet, setIsInitialDeadlineSet] = useState(false);
  const [isAddingNewDeadline, setIsAddingNewDeadline] = useState(false);
  const [newDeadlineDate, setNewDeadlineDate] = useState('');
  const [history, setHistory] = useState<{
    id: string;
    timestamp: string;
    item: string;
    user: string;
    oldValue: string;
    newValue: string;
  }[]>([]);

  const translateText = async (text: string, targetLang: 'English' | 'Spanish') => {
    if (!text) return null;
    setTranslationError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Translate the following text to ${targetLang}. Return ONLY the translated text. Do not include quotes, explanations, or markdown: "${text}"`,
      });
      return response.text?.trim().replace(/^["']|["']$/g, '') || null;
    } catch (error: any) {
      console.error("Translation error:", error);
      if (error.status === 429 || (error.message && error.message.includes('429'))) {
        setTranslationError("Limite de traduções atingido. Por favor, tente novamente mais tarde.");
      } else {
        setTranslationError("Erro ao traduzir. Tente novamente.");
      }
      return null;
    }
  };



  const items = [
    { id: 'credenciais', label: 'Credenciais', description: 'Solicite credenciais para sua equipe e prestadores.', icon: User },
    { id: 'indicacao_unico', label: 'Indicação de Prestador único', description: 'Indique o prestador responsável pelo seu estande.', icon: User },
    { id: 'indicacao_varios', label: 'Indicação de vários Prestadores', description: 'Indique múltiplos prestadores para diferentes serviços.', icon: User },
    { id: 'produtos', label: 'Serviços', description: 'Contrate serviços adicionais.', icon: ShoppingBag },
    { id: 'produtos_novos', label: 'Produtos', description: 'Contrate produtos adicionais.', icon: ShoppingBag },
    { id: 'taxas', label: 'Taxas', description: 'Consulte e realize o pagamento de taxas obrigatórias.', icon: FileText },
    { id: 'dados_uploads', label: 'Dados e Uploads', description: 'Crie formulários com perguntas, respostas e envie arquivos.', icon: Building2 },
    { id: 'downloads', label: 'Downloads', description: 'Acesse documentos e manuais importantes.', icon: FileText }
  ];

  const handleSelectItem = (itemId: string) => {
    setIsAddingItems(false);
    const newId = `${itemId}_copy_${Date.now()}`;
    handleOpenEditForm(newId);
  };

  const handleSaveForm = () => {
    if (!formTitle.trim()) {
      alert('Por favor, preencha o nome do formulário.');
      return;
    }
    if (editingFormName) {
      setItemsConfig(prev => ({
        ...prev,
        [editingFormName]: {
          formTitle,
          formTitleEn,
          formTitleEs,
          isMandatory,
          isDisabled,
          isAuthorizedOnly,
          deadlineDate,
          alertTextPt,
          alertTextEn,
          alertTextEs,
          explanationTextPt,
          explanationTextEn,
          explanationTextEs,
          requestTextPt,
          requestTextEn,
          requestTextEs,
          declarationTextPt,
          declarationTextEn,
          declarationTextEs,
          canIndicateOther,
          canIndicateSelf,
          canChooseOfficial,
          officialCompanies,
          savedCobrancas,
          savedProducts,
          savedUploads,
          savedCredentials,
          credentialFields,
          accessControl,
          visitationDays,
          visitationDates,
          credentialVigencias,
          cobrancaServiceName,
          cobrancaServiceNameEn,
          cobrancaServiceNameEs,
          cobrancaUnit,
          cobrancaUnitEn,
          cobrancaUnitEs,
          produtoServiceName,
          produtoServiceNameEn,
          produtoServiceNameEs,
          produtoUnit,
          produtoUnitEn,
          produtoUnitEs,
          produtoImage,
          produtoMinQuantity,
          produtoMaxQuantity,
          produtoSacado,
          produtoNationalPaymentMethods,
          produtoInternationalPaymentMethods,
          produtoEnableCostCenter,
          produtoCostCenter,
          produtoBudgetCode,
          produtoResultCenter,
          produtoProductCode,
          produtoVigencias,
          produtoAllowPrintWithOpenPayment,
          uploadNamePt,
          uploadNameEn,
          uploadNameEs,
          uploadDescription,
          uploadAllowPdf,
          uploadAllowJpeg,
          uploadAllowPng,
          uploadMaxWeight
        }
      }));

      setSelectedItems(prev => {
        if (!prev.includes(editingFormName)) {
          return [...prev, editingFormName];
        }
        return prev;
      });
    }
    setView('config');
  };



  const handleEditName = () => {
    setIsEditingName(true);
    setManualName('');
  };

  const handleSaveCredential = () => {
    const newCredential: Credential = {
      id: Math.random().toString(36).substr(2, 9),
      type: credentialType,
      name: credentialName,
      nameEn: credentialNameEn,
      nameEs: credentialNameEs,
      active: credentialActive,
      limitCalculation,
      calculationFactor,
      maxFreeQuantity,
      allowAboveLimit,
      maxPaidLimit,
      sacado: credentialSacado,
      nationalPayments: credentialNationalPayments,
      internationalPayments: credentialInternationalPayments,
      enableCostCenter: credentialEnableCostCenter,
      costCenter: credentialCostCenter,
      budgetCode: credentialBudgetCode,
      resultCenter: credentialResultCenter,
      productCode: credentialProductCode,
      pdfOnlineModel,
      pdfLocalModel,
      labelModel,
      fields: credentialFields,
      accessControl,
      visitationDays,
      visitationDates,
      vigencias: credentialVigencias
    };

    setSavedCredentials([...savedCredentials, newCredential]);
    
    // Reset states
    setCredentialType('EXPOSITOR');
    setCredentialName('');
    setCredentialNameEn('');
    setCredentialNameEs('');
    setCredentialActive(true);
    setLimitCalculation('Credenciais com custo');
    setCalculationFactor('');
    setMaxFreeQuantity('');
    setAllowAboveLimit('NÃO');
    setMaxPaidLimit('');
    setCredentialSacado('Expositor');
    setCredentialNationalPayments({ itau: false, santander: false, credit: false, pix: false });
    setCredentialInternationalPayments({ itau: false, santander: false, credit: false, pix: false });
    setCredentialEnableCostCenter(false);
    setCredentialCostCenter('');
    setCredentialBudgetCode('');
    setCredentialResultCenter('');
    setCredentialProductCode('');
    setPdfOnlineModel('NÃO APLICADO');
    setPdfLocalModel('NÃO APLICADO');
    setLabelModel('NÃO APLICADO');
    setCredentialFields({
      fullName: { enabled: true, mandatory: true },
      nameOnCredential: { enabled: false, mandatory: false },
      cpfPassport: { enabled: true, mandatory: true },
      company: { enabled: true, mandatory: true },
      companyOnCredential: { enabled: false, mandatory: false },
      cellphone: { enabled: false, mandatory: false },
      email: { enabled: false, mandatory: false },
      photo: { enabled: false, mandatory: false }
    });
    setAccessControl('Sem controle');
    setVisitationDays([
      { day: 'Dia 1', quantity: '' },
      { day: 'Dia 2', quantity: '' },
      { day: 'Dia 3', quantity: '' },
      { day: 'Dia 4', quantity: '' }
    ]);
    setVisitationDates([]);
    setCredentialVigencias([]);

    setIsAddingCredential(true);
    setIsCredenciaisFilled(true);
  };

  const handleSaveProduct = () => {
    const newProduct = {
      id: Math.random().toString(36).substr(2, 9),
      name: produtoServiceName,
      nameEn: produtoServiceNameEn,
      nameEs: produtoServiceNameEs,
      unit: produtoUnit,
      unitEn: produtoUnitEn,
      unitEs: produtoUnitEs,
      image: produtoImage,
      allowPrintWithOpenPayment: produtoAllowPrintWithOpenPayment,
      minQuantity: produtoMinQuantity,
      maxQuantity: produtoMaxQuantity,
      sacado: produtoSacado,
      nationalPaymentMethods: produtoNationalPaymentMethods,
      internationalPaymentMethods: produtoInternationalPaymentMethods,
      enableCostCenter: produtoEnableCostCenter,
      costCenter: produtoCostCenter,
      budgetCode: produtoBudgetCode,
      resultCenter: produtoResultCenter,
      productCode: produtoProductCode,
      vigencias: produtoVigencias
    };

    setSavedProducts([...savedProducts, newProduct]);
    
    // Reset states
    setProdutoServiceName('');
    setProdutoServiceNameEn('');
    setProdutoServiceNameEs('');
    setProdutoUnit('');
    setProdutoUnitEn('');
    setProdutoUnitEs('');
    setProdutoImage(null);
    setProdutoAllowPrintWithOpenPayment(false);
    setProdutoMinQuantity('');
    setProdutoMaxQuantity('');
    setProdutoSacado('Expositor');
    setProdutoNationalPaymentMethods({ itau: false, santander: false, credit: false, pix: false });
    setProdutoInternationalPaymentMethods({ itau: false, santander: false, credit: false, pix: false });
    setProdutoEnableCostCenter(false);
    setProdutoCostCenter('');
    setProdutoBudgetCode('');
    setProdutoResultCenter('');
    setProdutoProductCode('');
    setProdutoVigencias([]);

    setIsAddingProduct(true);
    setIsProdutoFilled(true);
  };

  const handleSaveUpload = () => {
    if (uploadNamePt.trim() === '') return;

    const newUpload = {
      id: Math.random().toString(36).substr(2, 9),
      namePt: uploadNamePt,
      nameEn: uploadNameEn,
      nameEs: uploadNameEs,
      description: uploadDescription,
      allowPdf: uploadAllowPdf,
      allowJpeg: uploadAllowJpeg,
      allowPng: uploadAllowPng,
      maxWeight: uploadMaxWeight
    };

    setSavedUploads([...savedUploads, newUpload]);
    
    // Reset form
    setUploadNamePt('');
    setUploadNameEn('');
    setUploadNameEs('');
    setUploadDescription('');
    setUploadAllowPdf(true);
    setUploadAllowJpeg(true);
    setUploadAllowPng(true);
    setUploadMaxWeight('');

    setIsAddingUpload(true);
    setIsUploadFilled(true);
  };

  const handleSaveCobranca = () => {
    if (cobrancaServiceName.trim() === '') return;

    const newCobranca = {
      id: Math.random().toString(36).substr(2, 9),
      name: cobrancaServiceName,
      nameEn: cobrancaServiceNameEn,
      nameEs: cobrancaServiceNameEs,
      unit: cobrancaUnit,
      unitEn: cobrancaUnitEn,
      unitEs: cobrancaUnitEs,
      allowPrintWithOpenPayment,
      fillMethod,
      minQuantity,
      maxQuantity,
      sacado,
      nationalPaymentMethods,
      internationalPaymentMethods,
      enableCostCenter,
      costCenter,
      budgetCode,
      resultCenter,
      productCode,
      vigencias
    };

    setSavedCobrancas([...savedCobrancas, newCobranca]);
    
    // Reset states
    setCobrancaServiceName('');
    setCobrancaServiceNameEn('');
    setCobrancaServiceNameEs('');
    setCobrancaUnit('');
    setCobrancaUnitEn('');
    setCobrancaUnitEs('');
    setAllowPrintWithOpenPayment(false);
    setFillMethod('Automático pela metragem');
    setMinQuantity('');
    setMaxQuantity('');
    setSacado('Expositor');
    setNationalPaymentMethods({ itau: false, santander: false, credit: false, pix: false });
    setInternationalPaymentMethods({ itau: false, santander: false, credit: false, pix: false });
    setEnableCostCenter(false);
    setCostCenter('');
    setBudgetCode('');
    setResultCenter('');
    setProductCode('');
    setVigencias([]);

    setIsAddingCobranca(true);
    setIsCobrancaFilled(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProdutoImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddProdutoVigencia = () => {
    if (newProdutoVigenciaData) {
      setProdutoVigencias([...produtoVigencias, {
        id: Math.random().toString(36).substr(2, 9),
        data: newProdutoVigenciaData,
        valorBRL: newProdutoVigenciaBRL || '0,00',
        valorUSD: newProdutoVigenciaUSD || '0,00',
        valorEUR: newProdutoVigenciaEUR || '0,00'
      }]);
      setNewProdutoVigenciaData('');
      setNewProdutoVigenciaBRL('');
      setNewProdutoVigenciaUSD('');
      setNewProdutoVigenciaEUR('');
    }
  };

  const handleAddCredentialVigencia = () => {
    if (newCredentialVigenciaData) {
      setCredentialVigencias([...credentialVigencias, {
        id: Math.random().toString(36).substr(2, 9),
        data: newCredentialVigenciaData,
        valorBRL: newCredentialVigenciaBRL || '0,00',
        valorUSD: newCredentialVigenciaUSD || '0,00',
        valorEUR: newCredentialVigenciaEUR || '0,00'
      }]);
      setNewCredentialVigenciaData('');
      setNewCredentialVigenciaBRL('');
      setNewCredentialVigenciaUSD('');
      setNewCredentialVigenciaEUR('');
    }
  };

  const handleOpenInclude = () => {
    setIsAddingItems(true);
  };

  const handleOpenEditForm = (name: string) => {
    setEditingFormName(name);
    const config = itemsConfig[name] || {};
    
    setFormTitle(config.formTitle || '');
    setFormTitleEn(config.formTitleEn || '');
    setFormTitleEs(config.formTitleEs || '');
    setIsMandatory(config.isMandatory || false);
    setIsDisabled(config.isDisabled || false);
    setIsAuthorizedOnly(config.isAuthorizedOnly || false);
    setDeadlineDate(config.deadlineDate || '');
    setAlertTextPt(config.alertTextPt || '');
    setAlertTextEn(config.alertTextEn || '');
    setAlertTextEs(config.alertTextEs || '');
    setExplanationTextPt(config.explanationTextPt || '');
    setExplanationTextEn(config.explanationTextEn || '');
    setExplanationTextEs(config.explanationTextEs || '');
    setRequestTextPt(config.requestTextPt || '');
    setRequestTextEn(config.requestTextEn || '');
    setRequestTextEs(config.requestTextEs || '');
    setDeclarationTextPt(config.declarationTextPt || 'Declaro, para os devidos fins, que sou o responsável legal pela contratação dos serviços solicitados neste formulário, na condição de Expositor contratante.\n\nAssumo integral responsabilidade por todas as informações fornecidas, bem como por quaisquer atividades, ações, instalações, produtos, serviços ou ocorrências relacionadas à minha participação no evento.\n\nEstou ciente de que toda e qualquer responsabilidade civil, administrativa ou legal decorrente da minha atuação no evento, incluindo danos materiais ou pessoais a terceiros, é de minha inteira responsabilidade, isentando a organização do evento e seus parceiros de quaisquer ônus ou obrigações decorrentes.\n\nDeclaro ainda estar de acordo com os termos estabelecidos e comprometo-me a cumpri-los integralmente.');
    setDeclarationTextEn(config.declarationTextEn || '');
    setDeclarationTextEs(config.declarationTextEs || '');
    setCanIndicateOther(config.canIndicateOther || false);
    setCanIndicateSelf(config.canIndicateSelf || false);
    setCanChooseOfficial(config.canChooseOfficial || false);
    setOfficialCompanies(config.officialCompanies || []);
    setSavedCobrancas(config.savedCobrancas || []);
    setSavedProducts(config.savedProducts || []);
    setSavedUploads(config.savedUploads || []);
    setSavedCredentials(config.savedCredentials || []);
    setCredentialFields(config.credentialFields || {
      fullName: { enabled: true, mandatory: true },
      nameOnCredential: { enabled: false, mandatory: false },
      cpfPassport: { enabled: true, mandatory: true },
      company: { enabled: true, mandatory: true },
      companyOnCredential: { enabled: false, mandatory: false },
      cellphone: { enabled: false, mandatory: false },
      email: { enabled: false, mandatory: false },
      photo: { enabled: false, mandatory: false }
    });
    setAccessControl(config.accessControl || 'Sem controle');
    setVisitationDays(config.visitationDays || [
      { day: 'Dia 1', quantity: '' },
      { day: 'Dia 2', quantity: '' },
      { day: 'Dia 3', quantity: '' },
      { day: 'Dia 4', quantity: '' }
    ]);
    setVisitationDates(config.visitationDates || []);
    setCredentialVigencias(config.credentialVigencias || []);
    setCobrancaServiceName(config.cobrancaServiceName || '');
    setCobrancaServiceNameEn(config.cobrancaServiceNameEn || '');
    setCobrancaServiceNameEs(config.cobrancaServiceNameEs || '');
    setCobrancaUnit(config.cobrancaUnit || '');
    setCobrancaUnitEn(config.cobrancaUnitEn || '');
    setCobrancaUnitEs(config.cobrancaUnitEs || '');
    setProdutoServiceName(config.produtoServiceName || '');
    setProdutoServiceNameEn(config.produtoServiceNameEn || '');
    setProdutoServiceNameEs(config.produtoServiceNameEs || '');
    setProdutoUnit(config.produtoUnit || '');
    setProdutoUnitEn(config.produtoUnitEn || '');
    setProdutoUnitEs(config.produtoUnitEs || '');
    setProdutoImage(config.produtoImage || null);
    setProdutoMinQuantity(config.produtoMinQuantity || '');
    setProdutoMaxQuantity(config.produtoMaxQuantity || '');
    setProdutoSacado(config.produtoSacado || 'Expositor');
    setProdutoNationalPaymentMethods(config.produtoNationalPaymentMethods || {
      itau: false,
      santander: false,
      credit: false,
      pix: false
    });
    setProdutoInternationalPaymentMethods(config.produtoInternationalPaymentMethods || {
      itau: false,
      santander: false,
      credit: false,
      pix: false
    });
    setProdutoEnableCostCenter(config.produtoEnableCostCenter || false);
    setProdutoCostCenter(config.produtoCostCenter || '');
    setProdutoBudgetCode(config.produtoBudgetCode || '');
    setProdutoResultCenter(config.produtoResultCenter || '');
    setProdutoProductCode(config.produtoProductCode || '');
    setProdutoVigencias(config.produtoVigencias || []);
    setProdutoAllowPrintWithOpenPayment(config.produtoAllowPrintWithOpenPayment || false);
    setUploadNamePt(config.uploadNamePt || '');
    setUploadNameEn(config.uploadNameEn || '');
    setUploadNameEs(config.uploadNameEs || '');
    setUploadDescription(config.uploadDescription || '');
    setUploadAllowPdf(config.uploadAllowPdf !== undefined ? config.uploadAllowPdf : true);
    setUploadAllowJpeg(config.uploadAllowJpeg !== undefined ? config.uploadAllowJpeg : true);
    setUploadAllowPng(config.uploadAllowPng !== undefined ? config.uploadAllowPng : true);
    setUploadMaxWeight(config.uploadMaxWeight || '');

    setView('editForm');
  };



  const renderList = () => (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-900">Manuais</h1>
        <button 
          onClick={() => {
            handleResetState();
            setView('checklist');
          }}
          className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-6 rounded-lg font-medium transition-colors shadow-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Criar
        </button>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-medium text-slate-600">Buscar</p>
        <div className="relative max-w-md">
          <input 
            type="text" 
            placeholder="Manual Fran"
            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <select className="bg-transparent text-sm font-medium text-slate-600 outline-none">
          <option>Ativado</option>
          <option>Desativado</option>
        </select>
      </div>

      <div className="space-y-4">
        {manuals.map((manual, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-6 bg-emerald-500 rounded-full relative cursor-pointer">
                <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
              </div>
              <span className="font-semibold text-slate-800">{manual.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => handleDuplicateManual(manual)}
                className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                title="Duplicar"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleEditManual(manual, i)}
                className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                title="Editar"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleEnterManual(manual, i)}
                className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
                title="Entrar no manual"
              >
                <ExternalLink className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleDeleteManual(i)}
                className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                title="Excluir"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderChecklist = () => (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={() => setView('list')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-slate-600" />
        </button>
        {isEditingName ? (
          <input
            type="text"
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            onBlur={() => setIsEditingName(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
            autoFocus
            className="text-3xl font-bold text-slate-900 bg-transparent border-b-2 border-emerald-500 outline-none min-w-[300px]"
            placeholder="Novo modelo de manual *"
          />
        ) : (
          <h1 className="text-3xl font-bold text-slate-900">
            {manualName || <span className="text-slate-400">Novo modelo de manual <span className="text-red-500">*</span></span>}
          </h1>
        )}
        <Edit2 
          className="w-5 h-5 text-emerald-500 cursor-pointer hover:text-emerald-600 transition-colors" 
          onClick={handleEditName}
        />
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button 
            onClick={() => setView('basic_config')}
            className={cn(
              "p-6 rounded-2xl border-2 text-left transition-all flex items-center justify-between group",
              checklistStatus.basicConfig ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-emerald-500"
            )}
          >
            <div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">Configuração básica</h3>
              <p className="text-sm text-slate-500 mt-1">Datas, locais e tipos de montagem</p>
            </div>
            {checklistStatus.basicConfig && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
          </button>

          <button 
            onClick={() => setView('themes_images')}
            className={cn(
              "p-6 rounded-2xl border-2 text-left transition-all flex items-center justify-between group",
              checklistStatus.themesImages ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-emerald-500"
            )}
          >
            <div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">Temas e Imagens</h3>
              <p className="text-sm text-slate-500 mt-1">Identidade visual do manual</p>
            </div>
            {checklistStatus.themesImages && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
          </button>

          <button 
            onClick={() => setView('texts')}
            className={cn(
              "p-6 rounded-2xl border-2 text-left transition-all flex items-center justify-between group",
              checklistStatus.texts ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-emerald-500"
            )}
          >
            <div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">Textos</h3>
              <p className="text-sm text-slate-500 mt-1">Termos e e-mails automáticos</p>
            </div>
            {checklistStatus.texts && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
          </button>

          <button 
            onClick={() => setView(selectedItems.length > 0 ? 'config' : 'create')}
            className={cn(
              "p-6 rounded-2xl border-2 text-left transition-all flex items-center justify-between group",
              checklistStatus.forms ? "border-emerald-500 bg-emerald-50" : "border-slate-200 hover:border-emerald-500"
            )}
          >
            <div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">Formulários</h3>
              <p className="text-sm text-slate-500 mt-1">Seleção de itens do manual</p>
            </div>
            {checklistStatus.forms && <CheckCircle2 className="w-6 h-6 text-emerald-500" />}
          </button>
        </div>

        <div className="flex justify-end pt-6 border-t border-slate-100">
          <button
            onClick={handleSaveManual}
            disabled={!Object.values(checklistStatus).every(Boolean)}
            className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-300 disabled:cursor-not-allowed text-white py-3 px-8 rounded-lg font-bold transition-colors"
          >
            Gravar e voltar
          </button>
        </div>
      </div>
    </div>
  );

  const renderBasicConfig = () => (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={() => setView('checklist')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-slate-600" />
        </button>
        <h1 className="text-3xl font-bold text-slate-900">Configuração básica</h1>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Data Inicial de realização</label>
            <input type="datetime-local" value={eventStartDate} onChange={e => setEventStartDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Data final de realização do evento</label>
            <input type="datetime-local" value={eventEndDate} onChange={e => setEventEndDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Data inicial da montagem</label>
            <input type="datetime-local" value={assemblyStartDate} onChange={e => setAssemblyStartDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Data final da montagem</label>
            <input type="datetime-local" value={assemblyEndDate} onChange={e => setAssemblyEndDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Data inicial de decoração</label>
            <input type="datetime-local" value={decorationStartDate} onChange={e => setDecorationStartDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Data final de decoração</label>
            <input type="datetime-local" value={decorationEndDate} onChange={e => setDecorationEndDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Data inicial da desmontagem</label>
            <input type="datetime-local" value={disassemblyStartDate} onChange={e => setDisassemblyStartDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Data final da desmontagem</label>
            <input type="datetime-local" value={disassemblyEndDate} onChange={e => setDisassemblyEndDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-slate-700">Local do Evento</label>
            <input type="text" placeholder="Informe o local do evento" value={eventLocation} onChange={e => setEventLocation(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-slate-700">Email Remetente do Evento</label>
            <input type="email" placeholder="Informe um email válido" value={senderEmail} onChange={e => setSenderEmail(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-slate-700">Personalize a URL</label>
            <input type="text" placeholder="nome-do-evento" value={customUrl} onChange={e => setCustomUrl(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
            {customUrl && (
              <p className="text-sm text-emerald-600 mt-1">
                A URL ficará: <strong>manual.euvou.events/{customUrl.toLowerCase().replace(/\s+/g, '-')}</strong>
              </p>
            )}
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className="text-sm font-semibold text-slate-700">Data de fechamento do link</label>
            <p className="text-xs text-slate-500 mb-2">Preenchimento não obrigatório, caso essa data seja inserida o manual será encerrado na data aplicada</p>
            <input type="datetime-local" value={linkClosingDate} onChange={e => setLinkClosingDate(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" />
          </div>
          {linkClosingDate && (
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold text-slate-700">Texto de encerramento obrigatório</label>
              <textarea value={closingText} onChange={e => setClosingText(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[100px]" placeholder="Digite o texto que será exibido quando o manual for encerrado..." />
            </div>
          )}
        </div>

        <div className="pt-6 border-t border-slate-100 space-y-6">
          <h3 className="text-lg font-bold text-slate-900">Locais para contrato dos expositores</h3>
          {contractLocations.map((loc, i) => (
            <div key={i} className="flex flex-col gap-4 p-4 border border-slate-200 rounded-xl">
              <div className="flex gap-2">
                <input type="text" value={loc.name} onChange={e => {
                  const newLocs = [...contractLocations];
                  newLocs[i].name = e.target.value;
                  setContractLocations(newLocs);
                }} className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="Nome do local" />
                <button onClick={() => setContractLocations(contractLocations.filter((_, idx) => idx !== i))} className="p-3 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Gerar projeto para esse local</span>
                <div onClick={() => {
                  const newLocs = [...contractLocations];
                  newLocs[i].generateProject = !newLocs[i].generateProject;
                  setContractLocations(newLocs);
                }} className={cn("w-10 h-5 rounded-full relative cursor-pointer transition-colors", loc.generateProject ? "bg-emerald-500" : "bg-slate-200")}>
                  <div className={cn("absolute top-1 w-3 h-3 bg-white rounded-full transition-all", loc.generateProject ? "right-1" : "left-1")} />
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => setContractLocations([...contractLocations, {name: '', generateProject: false}])} className="text-emerald-600 font-semibold text-sm hover:text-emerald-700 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Adicionar Local
          </button>
        </div>

        <div className="pt-6 border-t border-slate-100 space-y-6">
          <h3 className="text-lg font-bold text-slate-900">Tipos de montagem</h3>
          {assemblyTypes.map((type, i) => (
            <div key={i} className="p-4 border border-slate-200 rounded-xl space-y-4">
              <div className="flex justify-between items-center">
                <input type="text" value={type.name} onChange={e => {
                  const newTypes = [...assemblyTypes];
                  newTypes[i].name = e.target.value;
                  setAssemblyTypes(newTypes);
                }} className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500/20" placeholder="Nome da montagem" />
                <button onClick={() => setAssemblyTypes(assemblyTypes.filter((_, idx) => idx !== i))} className="p-2 ml-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Preencher os formulários com os prestadores oficiais e gerar cobranças</span>
                <div onClick={() => {
                  const newTypes = [...assemblyTypes];
                  newTypes[i].fillForms = !newTypes[i].fillForms;
                  setAssemblyTypes(newTypes);
                }} className={cn("w-10 h-5 rounded-full relative cursor-pointer transition-colors", type.fillForms ? "bg-emerald-500" : "bg-slate-200")}>
                  <div className={cn("absolute top-1 w-3 h-3 bg-white rounded-full transition-all", type.fillForms ? "right-1" : "left-1")} />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-700">Gerar projeto para esse tipo de montagem</span>
                <div onClick={() => {
                  const newTypes = [...assemblyTypes];
                  newTypes[i].generateProject = !newTypes[i].generateProject;
                  setAssemblyTypes(newTypes);
                }} className={cn("w-10 h-5 rounded-full relative cursor-pointer transition-colors", type.generateProject ? "bg-emerald-500" : "bg-slate-200")}>
                  <div className={cn("absolute top-1 w-3 h-3 bg-white rounded-full transition-all", type.generateProject ? "right-1" : "left-1")} />
                </div>
              </div>
            </div>
          ))}
          <button onClick={() => setAssemblyTypes([...assemblyTypes, {name: '', fillForms: false, generateProject: false}])} className="text-emerald-600 font-semibold text-sm hover:text-emerald-700 flex items-center gap-2">
            <Plus className="w-4 h-4" /> Incluir tipo de montagem
          </button>
        </div>

        <div className="flex justify-end pt-6 border-t border-slate-100">
          <button
            onClick={() => {
              setChecklistStatus(prev => ({ ...prev, basicConfig: true }));
              setView('checklist');
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white py-3 px-8 rounded-lg font-bold transition-colors"
          >
            Gravar e Voltar
          </button>
        </div>
      </div>
    </div>
  );

  const renderThemesImages = () => (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <button onClick={() => setView('checklist')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
          <ArrowLeft className="w-6 h-6 text-slate-600" />
        </button>
        <h1 className="text-3xl font-bold text-slate-900">Temas e Imagens</h1>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-8">
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Link Manual | Escolha imagem para versão Mobile</h3>
          <div className="grid gap-4">
            <div 
              onClick={() => document.getElementById('mobile-pt-upload')?.click()}
              className="relative p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center hover:border-emerald-500 transition-colors cursor-pointer bg-slate-50 overflow-hidden min-h-[160px] flex flex-col items-center justify-center"
            >
              <input 
                id="mobile-pt-upload"
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setMobileImagePt(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
              />
              {mobileImagePt ? (
                <img src={mobileImagePt} alt="Mobile PT" className="absolute inset-0 w-full h-full object-contain bg-white" referrerPolicy="no-referrer" />
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-700">Buscar imagem de exibição em link Português</p>
                  <p className="text-xs text-slate-500">00000 x 00000 pxls</p>
                </>
              )}
            </div>
            <div 
              onClick={() => document.getElementById('mobile-en-upload')?.click()}
              className="relative p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center hover:border-emerald-500 transition-colors cursor-pointer bg-slate-50 overflow-hidden min-h-[160px] flex flex-col items-center justify-center"
            >
              <input 
                id="mobile-en-upload"
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setMobileImageEn(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
              />
              {mobileImageEn ? (
                <img src={mobileImageEn} alt="Mobile EN" className="absolute inset-0 w-full h-full object-contain bg-white" referrerPolicy="no-referrer" />
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-700">Buscar imagem de exibição em link Inglês</p>
                  <p className="text-xs text-slate-500">00000 x 00000 pxls</p>
                </>
              )}
            </div>
            <div 
              onClick={() => document.getElementById('mobile-es-upload')?.click()}
              className="relative p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center hover:border-emerald-500 transition-colors cursor-pointer bg-slate-50 overflow-hidden min-h-[160px] flex flex-col items-center justify-center"
            >
              <input 
                id="mobile-es-upload"
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setMobileImageEs(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
              />
              {mobileImageEs ? (
                <img src={mobileImageEs} alt="Mobile ES" className="absolute inset-0 w-full h-full object-contain bg-white" referrerPolicy="no-referrer" />
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-700">Buscar imagem de exibição em link Espanhol</p>
                  <p className="text-xs text-slate-500">00000 x 00000 pxls</p>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-bold text-slate-900">Link Manual | Escolha imagem para versão Desktop</h3>
          <div className="grid gap-4">
            <div 
              onClick={() => document.getElementById('desktop-pt-upload')?.click()}
              className="relative p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center hover:border-emerald-500 transition-colors cursor-pointer bg-slate-50 overflow-hidden min-h-[160px] flex flex-col items-center justify-center"
            >
              <input 
                id="desktop-pt-upload"
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setDesktopImagePt(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
              />
              {desktopImagePt ? (
                <img src={desktopImagePt} alt="Desktop PT" className="absolute inset-0 w-full h-full object-contain bg-white" referrerPolicy="no-referrer" />
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-700">Buscar imagem de exibição em link Português</p>
                  <p className="text-xs text-slate-500">00000 x 00000 pxls</p>
                </>
              )}
            </div>
            <div 
              onClick={() => document.getElementById('desktop-en-upload')?.click()}
              className="relative p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center hover:border-emerald-500 transition-colors cursor-pointer bg-slate-50 overflow-hidden min-h-[160px] flex flex-col items-center justify-center"
            >
              <input 
                id="desktop-en-upload"
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setDesktopImageEn(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
              />
              {desktopImageEn ? (
                <img src={desktopImageEn} alt="Desktop EN" className="absolute inset-0 w-full h-full object-contain bg-white" referrerPolicy="no-referrer" />
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-700">Buscar imagem de exibição em link Inglês</p>
                  <p className="text-xs text-slate-500">00000 x 00000 pxls</p>
                </>
              )}
            </div>
            <div 
              onClick={() => document.getElementById('desktop-es-upload')?.click()}
              className="relative p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center hover:border-emerald-500 transition-colors cursor-pointer bg-slate-50 overflow-hidden min-h-[160px] flex flex-col items-center justify-center"
            >
              <input 
                id="desktop-es-upload"
                type="file" 
                className="hidden" 
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setDesktopImageEs(reader.result as string);
                    reader.readAsDataURL(file);
                  }
                }}
              />
              {desktopImageEs ? (
                <img src={desktopImageEs} alt="Desktop ES" className="absolute inset-0 w-full h-full object-contain bg-white" referrerPolicy="no-referrer" />
              ) : (
                <>
                  <p className="text-sm font-semibold text-slate-700">Buscar imagem de exibição em link Espanhol</p>
                  <p className="text-xs text-slate-500">00000 x 00000 pxls</p>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-100">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Cor de Fundo</label>
            <div className="flex gap-2">
              <input type="color" value={backgroundColor} onChange={e => setBackgroundColor(e.target.value)} className="w-12 h-12 rounded cursor-pointer" />
              <input type="text" value={backgroundColor} onChange={e => setBackgroundColor(e.target.value)} className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500/20 uppercase" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Cor da Fonte</label>
            <div className="flex gap-2">
              <input type="color" value={fontColor} onChange={e => setFontColor(e.target.value)} className="w-12 h-12 rounded cursor-pointer" />
              <input type="text" value={fontColor} onChange={e => setFontColor(e.target.value)} className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500/20 uppercase" />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-6 border-t border-slate-100">
          <button
            onClick={() => {
              setChecklistStatus(prev => ({ ...prev, themesImages: true }));
              setView('checklist');
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white py-3 px-8 rounded-lg font-bold transition-colors"
          >
            Gravar e Voltar
          </button>
        </div>
      </div>
    </div>
  );

  const handleTranslateTexts = async (sectionId: string) => {
    const ptText = texts[`${sectionId}Pt` as keyof typeof texts];
    if (!ptText) return;

    setTranslatingSectionId(sectionId);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Translate the following text to English and Spanish. Return ONLY a JSON object with "en" and "es" keys containing the translations. Do not include markdown formatting or any other text. Text: "${ptText}"`,
        config: {
          responseMimeType: "application/json",
        }
      });

      const result = JSON.parse(response.text || '{}');
      
      setTexts(prev => ({
        ...prev,
        [`${sectionId}En`]: result.en || prev[`${sectionId}En` as keyof typeof texts],
        [`${sectionId}Es`]: result.es || prev[`${sectionId}Es` as keyof typeof texts]
      }));
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setTranslatingSectionId(null);
    }
  };

  const renderTexts = () => {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        <div className="flex items-center gap-4">
          <button onClick={() => setView('checklist')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-slate-600" />
          </button>
          <h1 className="text-3xl font-bold text-slate-900">Textos</h1>
        </div>

        <div className="space-y-4">
          {textSections.map(section => {
            const ptValue = texts[`${section.id}Pt` as keyof typeof texts] || '';
            const enValue = texts[`${section.id}En` as keyof typeof texts] || '';
            const esValue = texts[`${section.id}Es` as keyof typeof texts] || '';

            const isPtFilled = ptValue && ptValue.replace(/<[^>]*>/g, '').trim().length > 0;
            const isEnFilled = enValue && enValue.replace(/<[^>]*>/g, '').trim().length > 0;
            const isEsFilled = esValue && esValue.replace(/<[^>]*>/g, '').trim().length > 0;

            const isFilled = isPtFilled && (!enableEnglish || isEnFilled) && (!enableSpanish || isEsFilled);

            return (
              <button
                key={section.id}
                onClick={() => {
                  setEditingSection(section.id);
                  setView('edit_text');
                }}
                className="w-full flex items-center justify-between p-6 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-emerald-200 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <h3 className="text-lg font-bold text-slate-900">{section.title}</h3>
                  <div className="flex gap-2">
                    <span className={cn("text-[10px] font-bold px-3 py-1 rounded-lg", isPtFilled ? "bg-emerald-500 text-white" : "bg-transparent border border-slate-300 text-slate-400")}>
                      PT
                    </span>
                    <span className={cn("text-[10px] font-bold px-3 py-1 rounded-lg", isEnFilled ? "bg-blue-900 text-white" : "bg-transparent border border-slate-300 text-slate-400")}>
                      EN
                    </span>
                    <span className={cn("text-[10px] font-bold px-3 py-1 rounded-lg", isEsFilled ? "bg-red-600 text-white" : "bg-transparent border border-slate-300 text-slate-400")}>
                      ES
                    </span>
                  </div>
                </div>
                <ChevronRight className="w-6 h-6 text-slate-400" />
              </button>
            );
          })}
        </div>

        <div className="flex justify-end pt-6">
          <button
            onClick={() => {
              setChecklistStatus(prev => ({ ...prev, texts: true }));
              setView('checklist');
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white py-3 px-8 rounded-lg font-bold transition-colors"
          >
            Gravar e Voltar
          </button>
        </div>
      </div>
    );
  };

  const renderEditText = () => {
    if (!editingSection) return null;
    const section = textSections.find(s => s.id === editingSection);
    
    // Obtém os valores atuais diretamente do estado 'texts'
    const ptValue = texts[`${editingSection}Pt` as keyof typeof texts] || '';
    const enValue = texts[`${editingSection}En` as keyof typeof texts] || '';
    const esValue = texts[`${editingSection}Es` as keyof typeof texts] || '';

    const isPtFilled = ptValue && ptValue.replace(/<[^>]*>/g, '').trim().length > 0;
    const isEnFilled = enValue && enValue.replace(/<[^>]*>/g, '').trim().length > 0;
    const isEsFilled = esValue && esValue.replace(/<[^>]*>/g, '').trim().length > 0;

    return (
      <div className="p-8 max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setView('texts')} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <ArrowLeft className="w-6 h-6 text-slate-600" />
            </button>
            <h1 className="text-3xl font-bold text-slate-900">Editar {section?.title}</h1>
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          {translationError && (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg font-bold text-sm">
              {translationError}
            </div>
          )}
          <div className="space-y-4 p-6 border-2 border-slate-100 rounded-2xl">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <span className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-sm">PT</span>
              </label>
              <span className={cn("text-xs font-bold px-3 py-1 rounded-full", isPtFilled ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500")}>
                {isPtFilled ? 'PREENCHIDO' : 'NÃO PREENCHIDO'}
              </span>
            </div>
            <QuillEditor 
              value={ptValue} 
              onChange={(val) => setTexts(prev => ({ ...prev, [`${editingSection}Pt`]: val }))} 
              className="h-48"
            />
          </div>

          <div className="space-y-4 p-6 border-2 border-slate-100 rounded-2xl">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <span className="bg-blue-900 text-white px-3 py-1 rounded-lg text-sm">EN</span>
              </label>
              <button 
                onClick={async () => {
                  setIsTranslating(true);
                  const translation = await translateText(ptValue, 'English');
                  if (translation) setTexts(prev => ({ ...prev, [`${editingSection}En`]: translation }));
                  setIsTranslating(false);
                }}
                className="text-xs font-bold text-blue-900 hover:text-blue-700 flex items-center gap-1"
              >
                <Wand2 className="w-3 h-3" /> Traduzir do português
              </button>
              <span className={cn("text-xs font-bold px-3 py-1 rounded-full", isEnFilled ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500")}>
                {isEnFilled ? 'PREENCHIDO' : 'NÃO PREENCHIDO'}
              </span>
            </div>
            <QuillEditor 
              value={enValue} 
              onChange={(val) => setTexts(prev => ({ ...prev, [`${editingSection}En`]: val }))} 
              className="h-48"
            />
          </div>
          <div className="space-y-4 p-6 border-2 border-slate-100 rounded-2xl">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                <span className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm">ES</span>
              </label>
              <button 
                onClick={async () => {
                  setIsTranslating(true);
                  const translation = await translateText(ptValue, 'Spanish');
                  if (translation) setTexts(prev => ({ ...prev, [`${editingSection}Es`]: translation }));
                  setIsTranslating(false);
                }}
                className="text-xs font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
              >
                <Wand2 className="w-3 h-3" /> Traduzir do português
              </button>
              <span className={cn("text-xs font-bold px-3 py-1 rounded-full", isEsFilled ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-500")}>
                {isEsFilled ? 'PREENCHIDO' : 'NÃO PREENCHIDO'}
              </span>
            </div>
            <QuillEditor 
              value={esValue} 
              onChange={(val) => setTexts(prev => ({ ...prev, [`${editingSection}Es`]: val }))} 
              className="h-48"
            />
          </div>
          <div className="flex justify-end gap-4 pt-6">
            <button onClick={() => setView('texts')} className="px-6 py-2 rounded-lg font-bold text-slate-600 hover:bg-slate-100">Cancelar</button>
            <button onClick={() => {
              setView('texts');
            }} className="px-6 py-2 rounded-lg font-bold bg-emerald-500 text-white hover:bg-emerald-600">Salvar</button>
          </div>
        </div>
      </div>
    );
  };

  const renderCreate = () => (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        {isEditingName ? (
          <input
            type="text"
            value={manualName}
            onChange={(e) => setManualName(e.target.value)}
            onBlur={() => setIsEditingName(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditingName(false)}
            autoFocus
            className="text-3xl font-bold text-slate-900 bg-transparent border-b-2 border-emerald-500 outline-none min-w-[300px]"
            placeholder="Novo modelo de manual *"
          />
        ) : (
          <h1 className="text-3xl font-bold text-slate-900">
            {manualName || <span className="text-slate-400">Novo modelo de manual <span className="text-red-500">*</span></span>}
          </h1>
        )}
        <Edit2 
          className="w-5 h-5 text-emerald-500 cursor-pointer hover:text-emerald-600 transition-colors" 
          onClick={handleEditName}
        />
        <div className="flex-1" />
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div 
              onClick={() => setEnableEnglish(!enableEnglish)}
              className={cn(
                "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                enableEnglish ? "bg-emerald-500" : "bg-slate-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                enableEnglish ? "right-1" : "left-1"
              )} />
            </div>
            <span className="text-xs font-semibold text-slate-700">Habilitar Inglês</span>
          </div>
          <div className="flex items-center gap-2">
            <div 
              onClick={() => setEnableSpanish(!enableSpanish)}
              className={cn(
                "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                enableSpanish ? "bg-emerald-500" : "bg-slate-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                enableSpanish ? "right-1" : "left-1"
              )} />
            </div>
            <span className="text-xs font-semibold text-slate-700">Habilitar Espanhol</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-12 rounded-[32px] border border-slate-100 shadow-sm space-y-12">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-slate-900">Selecione o que deseja incluir no manual:</h2>
          <button 
            onClick={() => setView('list')}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-8 h-8 text-slate-400" />
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, i) => (
            <button 
              key={i}
              onClick={() => handleSelectItem(item.id)}
              className="p-6 rounded-3xl border border-slate-100 text-left transition-all bg-white hover:bg-emerald-50 hover:border-emerald-200 group shadow-sm hover:shadow-md"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-2xl bg-slate-50 group-hover:bg-white transition-colors">
                  <item.icon className="w-6 h-6 text-slate-400 group-hover:text-emerald-500" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-900 group-hover:text-emerald-700">{item.label}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="flex justify-end pt-6 border-t border-slate-100">
          <button
            onClick={() => {
              setChecklistStatus(prev => ({ ...prev, forms: true }));
              setView('checklist');
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white py-3 px-8 rounded-lg font-bold transition-colors"
          >
            Gravar e Voltar
          </button>
        </div>
      </div>
    </div>
  );

  const renderConfig = () => (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <AnimatePresence>
        {isAddingItems && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white w-full max-w-4xl rounded-[32px] shadow-2xl p-12 space-y-8 overflow-y-auto max-h-[90vh]"
            >
              <div className="flex justify-between items-center">
                <h2 className="text-3xl font-bold text-slate-900">Selecione o que deseja incluir no manual:</h2>
                <button 
                  onClick={() => setIsAddingItems(false)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-8 h-8 text-slate-400" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {items.map((item, i) => (
                  <button 
                    key={i}
                    onClick={() => handleSelectItem(item.id)}
                    className="p-6 rounded-3xl border border-slate-100 text-left transition-all bg-white hover:bg-emerald-50 hover:border-emerald-200 group shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-2xl bg-slate-50 group-hover:bg-white transition-colors">
                        <item.icon className="w-6 h-6 text-slate-400 group-hover:text-emerald-500" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="font-bold text-slate-900 group-hover:text-emerald-700">{item.label}</h3>
                        <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-4">
        <div className="flex-1" />
        <div className="flex items-center gap-3">
          <button className="bg-slate-200 text-slate-600 py-2 px-8 rounded-md font-semibold text-sm">Salvo</button>
          <button className="bg-emerald-600 text-white py-2 px-8 rounded-md font-semibold text-sm">Visualizar</button>
          <button 
            onClick={() => {
              setChecklistStatus(prev => ({ ...prev, forms: true }));
              setView('checklist');
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-8 rounded-md font-semibold text-sm transition-colors"
          >
            Gravar e Voltar
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button 
          onClick={handleOpenInclude}
          className="bg-slate-800 hover:bg-slate-900 text-white py-2 px-8 rounded-md font-semibold text-sm transition-colors"
        >
          Incluir
        </button>
      </div>

      <div className="space-y-4">
        {selectedItems.map((itemId, i) => {
          const config = itemsConfig[itemId] || {};
          const baseItemId = itemId.split('_copy_')[0];
          const defaultItem = items.find(it => it.id === baseItemId);
          const displayTitle = config.formTitle || defaultItem?.label || itemId;
          
          return (
            <div 
              key={itemId} 
              draggable
              onDragStart={(e) => {
                dragRef.current = true;
                setDraggedIndex(i);
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedIndex === null || draggedIndex === i) return;
                const newItems = [...selectedItems];
                const draggedItem = newItems[draggedIndex];
                newItems.splice(draggedIndex, 1);
                newItems.splice(i, 0, draggedItem);
                setSelectedItems(newItems);
                setDraggedIndex(null);
              }}
              onDragEnd={() => {
                setDraggedIndex(null);
                setTimeout(() => { dragRef.current = false; }, 50);
              }}
              onClick={() => {
                if (!dragRef.current) {
                  handleOpenEditForm(itemId);
                }
              }}
              className={cn(
                "bg-white p-8 rounded-2xl border shadow-sm flex items-center justify-between cursor-pointer group transition-all",
                draggedIndex === i ? "opacity-50 border-emerald-500 scale-[0.98]" : "border-slate-100 hover:border-emerald-200"
              )}
            >
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-1 mr-2 cursor-grab active:cursor-grabbing text-slate-400 hover:text-emerald-500">
                  <GripVertical className="w-6 h-6" />
                </div>
                <span className="text-xl font-bold text-slate-800">{displayTitle}</span>
              </div>
              <div className="flex items-center gap-2">
                {config.deadline && (
                  <div className="flex items-center gap-2 text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100 mr-2">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-semibold">
                      {new Date(config.deadline + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                )}
                
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEditForm(itemId);
                  }}
                  className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                  title="Editar"
                >
                  <Edit2 className="w-5 h-5" />
                </button>

                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    const newItemId = `${itemId}_copy_${Date.now()}`;
                    setItemsConfig(prev => ({
                      ...prev,
                      [newItemId]: { ...config, formTitle: `${displayTitle} (Cópia)` }
                    }));
                    setSelectedItems(prev => {
                      const newItems = [...prev];
                      newItems.splice(i + 1, 0, newItemId);
                      return newItems;
                    });
                  }}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Duplicar"
                >
                  <Copy className="w-5 h-5" />
                </button>

                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedItems(prev => prev.filter(it => it !== itemId));
                  }}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Excluir"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          );
        })}
        {selectedItems.length === 0 && (
          <div className="bg-slate-50 p-12 rounded-2xl border border-dashed border-slate-200 text-center">
            <p className="text-slate-500 font-medium">Nenhum item selecionado para este manual.</p>
            <button 
              onClick={handleOpenInclude}
              className="mt-4 text-emerald-600 font-bold hover:underline"
            >
              Selecionar itens
            </button>
          </div>
        )}
      </div>
    </div>
  );

  const toggleSection = (field: string) => {
    setOpenSections(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSaveSection = (field: string) => {
    setOpenSections(prev => ({ ...prev, [field]: false }));
  };

  const handleSearchCnpj = () => {
    const cleanCnpj = cnpjSearch.replace(/\D/g, '');
    const found = mockCompanies.find(c => c.cnpj === cleanCnpj);
    if (found) {
      setSearchedCompany(found);
      setIsCreatingCompany(false);
    } else {
      setSearchedCompany(null);
      setIsCreatingCompany(true);
      setNewCompany({ cnpj: cleanCnpj });
    }
  };

  const handleAddOfficialCompany = () => {
    if (searchedCompany && !officialCompanies.find(c => c.cnpj === searchedCompany.cnpj)) {
      setOfficialCompanies(prev => [...prev, searchedCompany]);
      setSearchedCompany(null);
      setCnpjSearch('');
    } else if (isCreatingCompany && newCompany.cnpj && newCompany.razaoSocial) {
      const createdCompany = newCompany as Company;
      setOfficialCompanies(prev => [...prev, createdCompany]);
      mockCompanies.push(createdCompany);
      setIsCreatingCompany(false);
      setNewCompany({});
      setCnpjSearch('');
    }
  };

  const handleRemoveOfficialCompany = (cnpj: string) => {
    setOfficialCompanies(prev => prev.filter(c => c.cnpj !== cnpj));
  };

  const renderEditForm = () => (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <button onClick={() => setView('config')} className="p-2 hover:bg-slate-50 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-slate-600" />
          </button>
          <div className="flex justify-center flex-1">
            <div className="w-32 h-16 flex items-center justify-center">
              <svg viewBox="0 0 100 40" className="w-full h-full">
                <path d="M10 30 Q 25 10 40 30 T 70 30" fill="none" stroke="#00D26A" strokeWidth="4" />
                <text x="10" y="35" fontFamily="Montserrat" fontWeight="bold" fontSize="24" fill="#000">euVou</text>
              </svg>
            </div>
          </div>
          <div className="w-10" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-8 space-y-8">
        {/* Title and Action Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isEditingFormTitle ? (
              <input
                type="text"
                value={formTitle}
                placeholder={`${editingFormName} *`}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormTitle(val);
                  if (val.trim() === '') {
                    setFormTitleEn('');
                    setFormTitleEs('');
                  }
                }}
                onBlur={() => { 
                  setIsEditingFormTitle(false); 
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setIsEditingFormTitle(false);
                  }
                }}
                autoFocus
                className="text-3xl font-bold text-slate-900 bg-transparent border-b-2 border-emerald-500 outline-none min-w-[300px] placeholder:text-slate-400"
              />
            ) : (
              <h1 className="text-3xl font-bold text-slate-900">
                {formTitle || <span className="text-slate-400">{items.find(i => i.id === editingFormName)?.label || editingFormName} <span className="text-red-500">*</span></span>}
              </h1>
            )}
            <Edit2 className="w-5 h-5 text-emerald-500 cursor-pointer" onClick={() => setIsEditingFormTitle(true)} />
            {isTranslating && <Loader2 className="w-5 h-5 text-emerald-500 animate-spin" />}
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setView('config')}
              className="bg-slate-200 text-slate-500 py-2 px-8 rounded-lg font-bold text-sm"
            >
              Salvo
            </button>
            <button 
              onClick={handleSaveForm}
              className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-8 rounded-lg font-bold text-sm transition-colors"
            >
              Gravar
            </button>
          </div>
        </div>

        {/* Language Fields */}
        <div className="space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-slate-700">Traduções do Título</h3>
            <button 
              onClick={async () => {
                const textToTranslate = formTitle || items.find(i => i.id === editingFormName)?.label || editingFormName || '';
                if (!textToTranslate) return;
                
                setIsTranslating(true);
                try {
                  const [en, es] = await Promise.all([
                    translateText(textToTranslate, 'English'),
                    translateText(textToTranslate, 'Spanish')
                  ]);
                  if (en) setFormTitleEn(en);
                  if (es) setFormTitleEs(es);
                } finally {
                  setIsTranslating(false);
                }
              }}
              disabled={isTranslating}
              className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-2 disabled:opacity-50"
            >
              {isTranslating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
              Traduzir do português
            </button>
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-[#003366] text-white px-3 py-1 rounded font-bold text-sm">EN</div>
            <input
              ref={titleEnRef}
              type="text"
              value={formTitleEn}
              onChange={(e) => setFormTitleEn(e.target.value)}
              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1"
            />
            <Edit2 
              className="w-4 h-4 text-emerald-500 cursor-pointer" 
              onClick={() => titleEnRef.current?.focus()}
            />
          </div>
          <div className="flex items-center gap-4">
            <div className="bg-[#CC0000] text-white px-3 py-1 rounded font-bold text-sm">ES</div>
            <input
              ref={titleEsRef}
              type="text"
              value={formTitleEs}
              onChange={(e) => setFormTitleEs(e.target.value)}
              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1"
            />
            <Edit2 
              className="w-4 h-4 text-emerald-500 cursor-pointer" 
              onClick={() => titleEsRef.current?.focus()}
            />
          </div>
        </div>

        {/* Top Config Column */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
          </div>

          <div className="flex items-center gap-2">
            <div 
              onClick={() => setIsDisabled(!isDisabled)}
              className={cn(
                "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                isDisabled ? "bg-emerald-500" : "bg-slate-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                isDisabled ? "right-1" : "left-1"
              )} />
            </div>
            <span className="text-xs font-bold text-slate-700">Desabilitar</span>
          </div>

          <div className="flex items-center gap-2">
            <div 
              onClick={() => setIsMandatory(!isMandatory)}
              className={cn(
                "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                isMandatory ? "bg-emerald-500" : "bg-slate-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                isMandatory ? "right-1" : "left-1"
              )} />
            </div>
            <span className="text-xs font-bold text-slate-700">Solicitação Obrigatória</span>
          </div>

          <div className="flex items-center gap-2">
            <div 
              onClick={() => setIsAuthorizedOnly(!isAuthorizedOnly)}
              className={cn(
                "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                isAuthorizedOnly ? "bg-emerald-500" : "bg-slate-200"
              )}
            >
              <div className={cn(
                "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                isAuthorizedOnly ? "right-1" : "left-1"
              )} />
            </div>
            <span className="text-xs font-bold text-slate-700">Somente com autorização</span>
          </div>

          <div className="space-y-2 pt-2">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Data limite de solicitação <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-4">
              <input 
                type="datetime-local" 
                value={deadlineDate}
                onChange={(e) => setDeadlineDate(e.target.value)}
                disabled={isInitialDeadlineSet}
                className="bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 max-w-[200px] disabled:bg-slate-50 disabled:text-slate-500"
              />
              {!isInitialDeadlineSet && deadlineDate && (
                <button 
                  onClick={() => setIsInitialDeadlineSet(true)}
                  className="bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-emerald-600 transition-colors"
                >
                  Aplicar
                </button>
              )}
              {isInitialDeadlineSet && !isAddingNewDeadline && (
                <button 
                  onClick={() => setIsAddingNewDeadline(true)}
                  className="text-emerald-600 font-bold text-sm hover:underline"
                >
                  Nova data-limite
                </button>
              )}
            </div>

            {isAddingNewDeadline && (
              <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-100 max-w-md">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nova Data</label>
                  <input 
                    type="datetime-local" 
                    value={newDeadlineDate}
                    onChange={(e) => setNewDeadlineDate(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <button 
                    onClick={() => {
                      if (newDeadlineDate) {
                        const now = new Date();
                        setHistory(prev => [...prev, {
                          id: Math.random().toString(36).substr(2, 9),
                          timestamp: now.toLocaleString('pt-BR'),
                          item: 'Data limite de solicitação',
                          user: 'Thiago Grisorio',
                          oldValue: deadlineDate,
                          newValue: newDeadlineDate
                        }]);
                        setDeadlineDate(newDeadlineDate);
                        setNewDeadlineDate('');
                        setIsAddingNewDeadline(false);
                      }
                    }}
                    className="bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-emerald-600 transition-colors"
                  >
                    Salvar
                  </button>
                  <button 
                    onClick={() => {
                      setIsAddingNewDeadline(false);
                      setNewDeadlineDate('');
                    }}
                    className="text-slate-500 hover:text-slate-700 font-bold text-sm px-4 py-2"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Extra Toggles */}
        {editingFormName?.startsWith('indicacao_unico') && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div 
                onClick={() => setCanIndicateOther(!canIndicateOther)}
                className={cn(
                  "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                  canIndicateOther ? "bg-emerald-500" : "bg-slate-200"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                  canIndicateOther ? "right-1" : "left-1"
                )} />
              </div>
              <span className="text-xs font-bold text-slate-700">O expositor pode fazer indicação de empresa terceirizada</span>
            </div>
            <div className="flex items-center gap-2">
              <div 
                onClick={() => setCanIndicateSelf(!canIndicateSelf)}
                className={cn(
                  "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                  canIndicateSelf ? "bg-emerald-500" : "bg-slate-200"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                  canIndicateSelf ? "right-1" : "left-1"
                )} />
              </div>
              <span className="text-xs font-bold text-slate-700">O Expositor pode indicar a própria empresa como prestador</span>
            </div>
            <div className="flex items-center gap-2">
              <div 
                onClick={() => setCanChooseOfficial(!canChooseOfficial)}
                className={cn(
                  "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                  canChooseOfficial ? "bg-emerald-500" : "bg-slate-200"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                  canChooseOfficial ? "right-1" : "left-1"
                )} />
              </div>
              <span className="text-xs font-bold text-slate-700">O expositor pode escolher uma empresa oficial</span>
            </div>
          </div>
        )}

        {/* Prestador Oficial do Formulário (Produtos) */}
        {editingFormName?.startsWith('produtos') && (
          <div className="space-y-4">
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden p-8">
              <h2 className="text-xl font-bold text-slate-900 mb-6">
                {editingFormName?.startsWith('produtos_novos') ? 'Fornecedor oficial do formulário' : 'Prestador oficial do formulário'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Tipo de {editingFormName?.startsWith('produtos_novos') ? 'Produto' : 'Serviço'}
                  </label>
                  <select
                    value={officialServiceType}
                    onChange={(e) => setOfficialServiceType(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="">Selecione o tipo de {editingFormName?.startsWith('produtos_novos') ? 'produto' : 'serviço'}</option>
                    {serviceTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Empresa Cadastrada</label>
                  <select
                    value={officialCompany}
                    onChange={(e) => setOfficialCompany(e.target.value)}
                    disabled={!officialServiceType}
                    className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:bg-slate-50 disabled:text-slate-500"
                  >
                    <option value="">Selecione a empresa</option>
                    {mockCompanies.map(company => (
                      <option key={company.cnpj} value={company.cnpj}>{company.razaoSocial}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sections */}
        <div className="space-y-6">
          {/* Empresa Oficial Section */}
          {canChooseOfficial && (
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
              <div 
                className="p-8 flex items-center justify-between cursor-pointer select-none"
                onClick={() => setIsOfficialCompanyOpen(!isOfficialCompanyOpen)}
              >
                <div className="flex items-center gap-4">
                  <h2 className="text-2xl font-bold text-slate-900">Empresa oficial</h2>
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                </div>
                <ChevronRight className={cn("w-6 h-6 text-slate-300 transition-transform", isOfficialCompanyOpen && "rotate-90")} />
              </div>
              <AnimatePresence initial={false}>
                {isOfficialCompanyOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-8 pb-8 space-y-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">CNPJ / CPF</label>
                        <div className="flex gap-2">
                          <input 
                            type="text" 
                            value={cnpjSearch}
                            onChange={(e) => setCnpjSearch(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleSearchCnpj();
                              }
                            }}
                            placeholder="Digite o CNPJ ou CPF"
                            className="flex-1 bg-slate-50 border border-slate-100 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                          />
                          <button 
                            onClick={handleSearchCnpj}
                            className="bg-slate-800 text-white px-8 py-2 rounded-lg font-bold text-sm hover:bg-slate-700 transition-colors"
                          >
                            Buscar
                          </button>
                        </div>
                      </div>

                      {searchedCompany && (
                        <div className="grid grid-cols-2 gap-8 bg-slate-50 p-6 rounded-xl border border-slate-100">
                          <div className="space-y-4">
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Razão Social</p>
                              <p className="text-xs font-bold text-slate-700">{searchedCompany.razaoSocial}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nome Fantasia</p>
                              <p className="text-xs font-bold text-slate-700">{searchedCompany.nomeFantasia}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Endereço</p>
                              <p className="text-xs font-bold text-slate-700">{searchedCompany.endereco}</p>
                            </div>
                          </div>
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <div>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Contato: {searchedCompany.contato}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email: {searchedCompany.email}</p>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Telefone: {searchedCompany.telefone}</p>
                              </div>
                              <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                            </div>
                          </div>
                        </div>
                      )}

                      {isCreatingCompany && (
                        <div className="space-y-4 bg-slate-50 p-6 rounded-xl border border-slate-100">
                          <h3 className="font-bold text-slate-700 mb-4">Cadastrar Nova Empresa</h3>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Razão Social</label>
                              <input 
                                type="text" 
                                value={newCompany.razaoSocial || ''}
                                onChange={(e) => setNewCompany({...newCompany, razaoSocial: e.target.value})}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nome Fantasia</label>
                              <input 
                                type="text" 
                                value={newCompany.nomeFantasia || ''}
                                onChange={(e) => setNewCompany({...newCompany, nomeFantasia: e.target.value})}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                            </div>
                            <div className="space-y-2 col-span-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Endereço</label>
                              <input 
                                type="text" 
                                value={newCompany.endereco || ''}
                                onChange={(e) => setNewCompany({...newCompany, endereco: e.target.value})}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Contato</label>
                              <input 
                                type="text" 
                                value={newCompany.contato || ''}
                                onChange={(e) => setNewCompany({...newCompany, contato: e.target.value})}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email</label>
                              <input 
                                type="email" 
                                value={newCompany.email || ''}
                                onChange={(e) => setNewCompany({...newCompany, email: e.target.value})}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Telefone</label>
                              <input 
                                type="text" 
                                value={newCompany.telefone || ''}
                                onChange={(e) => setNewCompany({...newCompany, telefone: e.target.value})}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {(searchedCompany || isCreatingCompany) && (
                        <button 
                          onClick={handleAddOfficialCompany}
                          className="bg-emerald-500 text-white px-8 py-2 rounded-lg font-bold text-sm hover:bg-emerald-600 transition-colors"
                        >
                          Incluir
                        </button>
                      )}
                      
                      {officialCompanies.length > 0 && (
                        <div className="border border-slate-100 rounded-xl overflow-hidden mt-6">
                          <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50">
                              <tr>
                                <th className="px-6 py-3 font-bold text-slate-500">Empresa</th>
                                <th className="px-6 py-3 font-bold text-slate-500">CNPJ</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {officialCompanies.map((company) => (
                                <tr key={company.cnpj}>
                                  <td className="px-6 py-4 flex items-center gap-3">
                                    <XCircle 
                                      className="w-5 h-5 text-slate-400 cursor-pointer hover:text-red-500 transition-colors" 
                                      onClick={() => handleRemoveOfficialCompany(company.cnpj)}
                                    />
                                    <span className="font-bold text-slate-700">{company.razaoSocial}</span>
                                  </td>
                                  <td className="px-6 py-4 font-bold text-slate-700">{company.cnpj}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}



          {/* Text Sections */}
          {[
            { title: 'Texto de Alerta', pt: alertTextPt, en: alertTextEn, es: alertTextEs, setPt: setAlertTextPt, setEn: setAlertTextEn, setEs: setAlertTextEs, field: 'alert', enRef: alertEnRef, esRef: alertEsRef },
            { title: 'Texto de Explicação', pt: explanationTextPt, en: explanationTextEn, es: explanationTextEs, setPt: setExplanationTextPt, setEn: setExplanationTextEn, setEs: setExplanationTextEs, field: 'explanation', enRef: explanationEnRef, esRef: explanationEsRef },
            { title: 'Texto de Solicitação', pt: requestTextPt, en: requestTextEn, es: requestTextEs, setPt: setRequestTextPt, setEn: setRequestTextEn, setEs: setRequestTextEs, field: 'request', enRef: requestEnRef, esRef: requestEsRef },
            { title: 'Texto de Declaração', pt: declarationTextPt, en: declarationTextEn, es: declarationTextEs, setPt: setDeclarationTextPt, setEn: setDeclarationTextEn, setEs: setDeclarationTextEs, field: 'declaration', enRef: declarationEnRef, esRef: declarationEsRef }
          ].map((section) => {
            const isFilled = section.pt.replace(/<[^>]*>/g, '').trim().length > 0;
            const isOpen = openSections[section.field];

            return (
            <div key={section.title} className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
              <div 
                className="p-8 flex items-center justify-between cursor-pointer select-none"
                onClick={() => toggleSection(section.field)}
              >
                <div className="flex items-center gap-4">
                  <h2 className="text-2xl font-bold text-slate-900">{section.title}</h2>
                  {isFilled ? (
                    <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">Preenchido</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 bg-slate-100 text-slate-500 px-3 py-1 rounded-full border border-slate-200">
                      <Circle className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-wider">Não preenchido</span>
                    </div>
                  )}
                </div>
                <ChevronRight className={cn("w-6 h-6 text-slate-300 transition-transform", isOpen && "rotate-90")} />
              </div>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-8 pb-8 space-y-6">
                      {section.field === 'declaration' && (
                        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm font-medium">
                          Esse texto de declaração é um padrão do sistema, caso prefira você pode alterá-lo.
                        </div>
                      )}
                      <div className="space-y-6">
                        <div className="space-y-4 p-6 border-2 border-slate-100 rounded-2xl">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                              <span className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-sm">PT</span>
                            </label>
                          </div>
                          <QuillEditor 
                            value={section.pt}
                            onChange={(val) => {
                              section.setPt(val);
                              if (val.replace(/<[^>]*>/g, '').trim() === '') {
                                section.setEn('');
                                section.setEs('');
                              }
                            }}
                            className="h-48"
                          />
                        </div>

                        <div className="space-y-4 p-6 border-2 border-slate-100 rounded-2xl">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                              <span className="bg-blue-900 text-white px-3 py-1 rounded-lg text-sm">EN</span>
                            </label>
                            <button 
                              onClick={async () => {
                                const translated = await translateText(section.pt, 'English');
                                if (translated) section.setEn(translated);
                              }}
                              className="text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-2"
                            >
                              <Wand2 className="w-4 h-4" /> Traduzir do português
                            </button>
                          </div>
                          <QuillEditor 
                            value={section.en}
                            onChange={(val) => section.setEn(val)}
                            className="h-48"
                          />
                        </div>

                        <div className="space-y-4 p-6 border-2 border-slate-100 rounded-2xl">
                          <div className="flex items-center justify-between">
                            <label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                              <span className="bg-red-600 text-white px-3 py-1 rounded-lg text-sm">ES</span>
                            </label>
                            <button 
                              onClick={async () => {
                                const translated = await translateText(section.pt, 'Spanish');
                                if (translated) section.setEs(translated);
                              }}
                              className="text-sm font-bold text-red-600 hover:text-red-700 flex items-center gap-2"
                            >
                              <Wand2 className="w-4 h-4" /> Traduzir do português
                            </button>
                          </div>
                          <QuillEditor 
                            value={section.es}
                            onChange={(val) => section.setEs(val)}
                            className="h-48"
                          />
                        </div>
                      </div>
                      <button 
                        onClick={() => handleSaveSection(section.field)}
                        className="bg-emerald-500 hover:bg-emerald-600 text-white px-8 py-2 rounded-lg font-bold text-sm transition-colors mt-6"
                      >
                        Salvar
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )})}
        </div>

        {/* Cobrança Section */}
        {(editingFormName?.startsWith('indicacao_unico') || editingFormName?.startsWith('taxas')) && (
        <div className="mt-8 bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
            <div 
              className="p-8 flex items-center justify-between cursor-pointer select-none"
              onClick={() => setIsCobrancaOpen(!isCobrancaOpen)}
            >
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold text-slate-900">Cobrança</h2>
                {isCobrancaFilled ? (
                  <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Preenchido</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-slate-100 text-slate-500 px-3 py-1 rounded-full border border-slate-200">
                    <Circle className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Não preenchido</span>
                  </div>
                )}
              </div>
              <ChevronRight className={cn("w-6 h-6 text-slate-300 transition-transform", isCobrancaOpen && "rotate-90")} />
            </div>
            <AnimatePresence initial={false}>
              {isCobrancaOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="px-8 pb-8 space-y-8">
                    {/* List of Saved Cobrancas */}
                    {savedCobrancas.length > 0 && (
                      <div className="space-y-3">
                        {savedCobrancas.map((cob) => (
                          <div 
                            key={cob.id} 
                            className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 group hover:border-emerald-200 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                              </div>
                              <div>
                                <p className="font-bold text-slate-900">{cob.name}</p>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                                  {cob.unit} • {cob.sacado}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => {
                                  setSavedCobrancas(prev => prev.filter(c => c.id !== cob.id));
                                  if (savedCobrancas.length === 1) setIsCobrancaFilled(false);
                                }}
                                className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {!isAddingCobranca ? (
                      <button 
                        onClick={() => setIsAddingCobranca(true)}
                        className="flex items-center gap-2 text-emerald-500 font-bold text-sm hover:text-emerald-600 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Adicionar cobrança
                      </button>
                    ) : (
                      <div className="space-y-8 border-t border-slate-100 pt-8">
                        <div className="flex justify-between items-center">
                          <h3 className="text-lg font-bold text-slate-900">Nova Cobrança</h3>
                          <button 
                            onClick={() => setIsAddingCobranca(false)}
                            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                          >
                            <X className="w-5 h-5 text-slate-400" />
                          </button>
                        </div>

                        {/* Nome da cobrança */}
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Nome da cobrança</label>
                            <input 
                              type="text" 
                              value={cobrancaServiceName} 
                              onChange={(e) => {
                                const val = e.target.value;
                                setCobrancaServiceName(val);
                                if (val.trim() === '') {
                                  setCobrancaServiceNameEn('');
                                  setCobrancaServiceNameEs('');
                                }
                              }}
                              
                              placeholder=""
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="bg-[#003366] text-white px-3 py-1 rounded font-bold text-sm">EN</div>
                            <input 
                              type="text" 
                              value={cobrancaServiceNameEn} 
                              onChange={(e) => setCobrancaServiceNameEn(e.target.value)} 
                              placeholder=""
                              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                            />
                            <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="bg-[#CC0000] text-white px-3 py-1 rounded font-bold text-sm">ES</div>
                            <input 
                              type="text" 
                              value={cobrancaServiceNameEs} 
                              onChange={(e) => setCobrancaServiceNameEs(e.target.value)} 
                              placeholder=""
                              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                            />
                            <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                          </div>
                        </div>

                        {/* Unidade */}
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Unidade</label>
                            <input 
                              type="text" 
                              value={cobrancaUnit} 
                              onChange={(e) => {
                                const val = e.target.value;
                                setCobrancaUnit(val);
                                if (val.trim() === '') {
                                  setCobrancaUnitEn('');
                                  setCobrancaUnitEs('');
                                }
                              }}
                              
                              placeholder=""
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="bg-[#003366] text-white px-3 py-1 rounded font-bold text-sm">EN</div>
                            <input 
                              type="text" 
                              value={cobrancaUnitEn} 
                              onChange={(e) => setCobrancaUnitEn(e.target.value)} 
                              placeholder=""
                              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                            />
                            <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="bg-[#CC0000] text-white px-3 py-1 rounded font-bold text-sm">ES</div>
                            <input 
                              type="text" 
                              value={cobrancaUnitEs} 
                              onChange={(e) => setCobrancaUnitEs(e.target.value)} 
                              placeholder=""
                              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                            />
                            <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                          </div>
                        </div>

                        {/* Permitir impressão com pagamento em aberto */}
                        <div className="flex items-center gap-4">
                          <div 
                            onClick={() => setAllowPrintWithOpenPayment(!allowPrintWithOpenPayment)}
                            className={cn(
                              "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                              allowPrintWithOpenPayment ? "bg-emerald-500" : "bg-slate-200"
                            )}
                          >
                            <div className={cn(
                              "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                              allowPrintWithOpenPayment ? "right-1" : "left-1"
                            )} />
                          </div>
                          <span className="text-sm font-bold text-slate-700">Permitir a impressão da credencial com o pagamento em aberto</span>
                        </div>

                        {/* Método de preenchimento e Quantidades */}
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Método de preenchimento</label>
                          <select
                            value={fillMethod}
                            onChange={(e) => setFillMethod(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                          >
                            <option value="Automático pela metragem">Automático pela metragem</option>
                            <option value="Manual - quantidade deve ser inserida">Manual - quantidade deve ser inserida</option>
                            <option value="Automático por solicitação">Automático por solicitação</option>
                            <option value="Automático por evento">Automático por evento</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Quantidade Mínima</label>
                            <input 
                              type="number" 
                              maxLength={5}
                              value={minQuantity}
                              onChange={(e) => setMinQuantity(e.target.value.slice(0, 5))}
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Quantidade Máxima</label>
                            <input 
                              type="number" 
                              maxLength={5}
                              value={maxQuantity}
                              onChange={(e) => setMaxQuantity(e.target.value.slice(0, 5))}
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Sacado</label>
                          <select
                            value={sacado}
                            onChange={(e) => setSacado(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                          >
                            <option value="Expositor">Expositor</option>
                            <option value="Prestador">Prestador</option>
                          </select>
                        </div>

                        {/* Formas de pagamento nacional */}
                        <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-500">Formas de pagamento nacional</label>
                          <div className="flex flex-wrap gap-6">
                            {Object.entries({
                              itau: 'Boleto Itaú',
                              santander: 'Boleto Santander',
                              credit: 'Cartão de crédito',
                              pix: 'PIX'
                            }).map(([key, label]) => (
                              <div key={`nat-${key}`} className="flex items-center gap-2">
                                <div 
                                  onClick={() => setNationalPaymentMethods(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
                                  className={cn(
                                    "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                    nationalPaymentMethods[key as keyof typeof nationalPaymentMethods] ? "bg-emerald-500" : "bg-slate-200"
                                  )}
                                >
                                  <div className={cn(
                                    "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                    nationalPaymentMethods[key as keyof typeof nationalPaymentMethods] ? "right-1" : "left-1"
                                  )} />
                                </div>
                                <span className="text-sm font-bold text-slate-700">{label}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Formas de pagamento internacional */}
                        <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-500">Formas de pagamento internacional</label>
                          <div className="flex flex-wrap gap-6">
                            {Object.entries({
                              itau: 'Boleto Itaú',
                              santander: 'Boleto Santander',
                              credit: 'Cartão de crédito',
                              pix: 'PIX'
                            }).map(([key, label]) => (
                              <div key={`int-${key}`} className="flex items-center gap-2">
                                <div 
                                  onClick={() => setInternationalPaymentMethods(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
                                  className={cn(
                                    "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                    internationalPaymentMethods[key as keyof typeof internationalPaymentMethods] ? "bg-emerald-500" : "bg-slate-200"
                                  )}
                                >
                                  <div className={cn(
                                    "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                    internationalPaymentMethods[key as keyof typeof internationalPaymentMethods] ? "right-1" : "left-1"
                                  )} />
                                </div>
                                <span className="text-sm font-bold text-slate-700">{label}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Centro de Custo */}
                        <div className="space-y-4 border-t border-slate-100 pt-6">
                          <div className="flex items-center gap-4">
                            <div 
                              onClick={() => setEnableCostCenter(!enableCostCenter)}
                              className={cn(
                                "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                                enableCostCenter ? "bg-emerald-500" : "bg-slate-200"
                              )}
                            >
                              <div className={cn(
                                "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                                enableCostCenter ? "right-1" : "left-1"
                              )} />
                            </div>
                            <span className="text-sm font-bold text-slate-700">Habilitar códigos de centro de custo</span>
                          </div>

                          {enableCostCenter && (
                            <div className="grid grid-cols-2 gap-6 mt-4">
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500">Centro de custo</label>
                                <input 
                                  type="text" 
                                  maxLength={20}
                                  value={costCenter}
                                  onChange={(e) => setCostCenter(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500">Código de orçamento</label>
                                <input 
                                  type="text" 
                                  maxLength={20}
                                  value={budgetCode}
                                  onChange={(e) => setBudgetCode(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500">Centro de resultado</label>
                                <input 
                                  type="text" 
                                  maxLength={20}
                                  value={resultCenter}
                                  onChange={(e) => setResultCenter(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500">Código do produto</label>
                                <input 
                                  type="text" 
                                  maxLength={20}
                                  value={productCode}
                                  onChange={(e) => setProductCode(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Descontos */}
                        <div className="border-t border-slate-100 pt-6 space-y-4">
                          <h3 className="text-sm font-bold text-slate-900">Descontos</h3>
                          <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">% Desconto SINDIPROM</label>
                              <input type="text" defaultValue="" className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">% Desconto Expositor</label>
                              <input type="text" defaultValue="" className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">% Desconto Prestador Oficial</label>
                              <input type="text" defaultValue="" className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" />
                            </div>
                          </div>
                        </div>

                        {/* Valores e Vigência */}
                        <div className="border-t border-slate-100 pt-6 space-y-4">
                          <h3 className="text-sm font-bold text-slate-900">Valores e Vigências</h3>
                          <div className="grid grid-cols-4 gap-4 items-end">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">Data vigente</label>
                              <input 
                                type="text" 
                                value={newVigenciaData}
                                onChange={(e) => setNewVigenciaData(e.target.value)}
                                placeholder="DD/MM/AAAA" 
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">Valor R$</label>
                              <input 
                                type="text" 
                                value={newVigenciaBRL}
                                onChange={(e) => setNewVigenciaBRL(e.target.value)}
                                placeholder="0,00" 
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">Valor $</label>
                              <input 
                                type="text" 
                                value={newVigenciaUSD}
                                onChange={(e) => setNewVigenciaUSD(e.target.value)}
                                placeholder="0,00" 
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                            <div className="flex items-end gap-2">
                              <div className="space-y-2 flex-1">
                                <label className="text-xs font-bold text-slate-500 block">Valor €</label>
                                <input 
                                  type="text" 
                                  value={newVigenciaEUR}
                                  onChange={(e) => setNewVigenciaEUR(e.target.value)}
                                  placeholder="0,00" 
                                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                                />
                              </div>
                              <div className="h-[38px] flex items-center justify-center">
                                <Plus 
                                  className="w-5 h-5 text-emerald-500 cursor-pointer hover:text-emerald-600 transition-colors" 
                                  onClick={() => {
                                    if (newVigenciaData) {
                                      setVigencias([...vigencias, {
                                        id: Math.random().toString(36).substr(2, 9),
                                        data: newVigenciaData,
                                        valorBRL: newVigenciaBRL || '0,00',
                                        valorUSD: newVigenciaUSD || '0,00',
                                        valorEUR: newVigenciaEUR || '0,00'
                                      }]);
                                      setNewVigenciaData('');
                                      setNewVigenciaBRL('');
                                      setNewVigenciaUSD('');
                                      setNewVigenciaEUR('');
                                    }
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {vigencias.length > 0 && (
                          <div className="border border-slate-100 rounded-xl overflow-hidden mt-6">
                            <table className="w-full text-left text-sm">
                              <thead className="bg-slate-50">
                                <tr>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Data vigente</th>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Valor R$</th>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Valor $</th>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Valor €</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {vigencias.map((vig) => (
                                  <tr key={vig.id}>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.data}</td>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.valorBRL}</td>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.valorUSD}</td>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.valorEUR}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        <div className="flex items-center gap-3 pt-4">
                          <button 
                            onClick={handleSaveCobranca}
                            className="bg-emerald-500 hover:bg-emerald-600 transition-colors text-white px-8 py-2 rounded-lg font-bold text-sm"
                          >
                            Salvar
                          </button>
                          <button 
                            onClick={() => setIsAddingCobranca(false)}
                            className="bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600 px-8 py-2 rounded-lg font-bold text-sm"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Produtos Section */}
        {editingFormName?.startsWith('produtos') && (
        <div className="mt-8 bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
            <div 
              className="p-8 flex items-center justify-between cursor-pointer select-none"
              onClick={() => setIsProdutoOpen(!isProdutoOpen)}
            >
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold text-slate-900">
                  {editingFormName?.startsWith('produtos_novos') ? 'Produtos' : 'Serviços'}
                </h2>
                {isProdutoFilled ? (
                  <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Preenchido</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-slate-100 text-slate-500 px-3 py-1 rounded-full border border-slate-200">
                    <Circle className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Não preenchido</span>
                  </div>
                )}
              </div>
              <ChevronRight className={cn("w-6 h-6 text-slate-300 transition-transform", isProdutoOpen && "rotate-90")} />
            </div>

            <AnimatePresence initial={false}>
              {isProdutoOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="px-8 pb-8 space-y-8">
                    {/* List of Saved Products */}
                    {savedProducts.length > 0 && (
                      <div className="space-y-3">
                        {savedProducts.map((prod) => (
                          <div 
                            key={prod.id} 
                            className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 group hover:border-emerald-200 transition-colors"
                          >
                            <div className="flex items-center gap-3">
                              {prod.image ? (
                                <img src={prod.image} alt={prod.name} className="w-10 h-10 rounded-lg object-cover border border-slate-200" referrerPolicy="no-referrer" />
                              ) : (
                                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                                </div>
                              )}
                              <div>
                                <p className="font-bold text-slate-900">{prod.name}</p>
                                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                                  {prod.unit} • {prod.sacado}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => {
                                  setSavedProducts(prev => prev.filter(p => p.id !== prod.id));
                                  if (savedProducts.length === 1) setIsProdutoFilled(false);
                                }}
                                className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {!isAddingProduct ? (
                      <button 
                        onClick={() => setIsAddingProduct(true)}
                        className="flex items-center gap-2 text-emerald-500 font-bold text-sm hover:text-emerald-600 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Adicionar {editingFormName?.startsWith('produtos_novos') ? 'produto' : 'serviço'}
                      </button>
                    ) : (
                      <div className="space-y-8 border-t border-slate-100 pt-8">
                        <div className="flex justify-between items-center">
                          <h3 className="text-lg font-bold text-slate-900">
                            Novo {editingFormName?.startsWith('produtos_novos') ? 'Produto' : 'Serviço'}
                          </h3>
                          <button 
                            onClick={() => setIsAddingProduct(false)}
                            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                          >
                            <X className="w-5 h-5 text-slate-400" />
                          </button>
                        </div>

                        {/* Imagem do Produto */}
                        <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-500 uppercase">
                            Imagem do {editingFormName?.startsWith('produtos_novos') ? 'Produto' : 'Serviço'}
                          </label>
                          <div className="flex items-center gap-6">
                            <div className="relative w-32 h-32 bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl flex items-center justify-center overflow-hidden group">
                              {produtoImage ? (
                                <img src={produtoImage} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <Plus className="w-8 h-8 text-slate-300" />
                              )}
                              <input 
                                type="file" 
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="absolute inset-0 opacity-0 cursor-pointer"
                              />
                            </div>
                            <div className="space-y-1">
                              <p className="text-sm font-bold text-slate-700">Inserir imagem</p>
                              <p className="text-xs text-slate-400">Tamanho recomendado: 800x800px</p>
                            </div>
                          </div>
                        </div>

                        {/* Nome do produto */}
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">
                              Nome do {editingFormName?.startsWith('produtos_novos') ? 'produto' : 'serviço'}
                            </label>
                            <input 
                              type="text" 
                              value={produtoServiceName} 
                              onChange={(e) => {
                                const val = e.target.value;
                                setProdutoServiceName(val);
                                if (val.trim() === '') {
                                  setProdutoServiceNameEn('');
                                  setProdutoServiceNameEs('');
                                }
                              }}
                              
                              placeholder=""
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="bg-[#003366] text-white px-3 py-1 rounded font-bold text-sm">EN</div>
                            <input 
                              type="text" 
                              value={produtoServiceNameEn} 
                              onChange={(e) => setProdutoServiceNameEn(e.target.value)} 
                              placeholder=""
                              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                            />
                            <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="bg-[#CC0000] text-white px-3 py-1 rounded font-bold text-sm">ES</div>
                            <input 
                              type="text" 
                              value={produtoServiceNameEs} 
                              onChange={(e) => setProdutoServiceNameEs(e.target.value)} 
                              placeholder=""
                              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                            />
                            <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                          </div>
                        </div>

                        {/* Unidade */}
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Unidade</label>
                            <input 
                              type="text" 
                              value={produtoUnit} 
                              onChange={(e) => {
                                const val = e.target.value;
                                setProdutoUnit(val);
                                if (val.trim() === '') {
                                  setProdutoUnitEn('');
                                  setProdutoUnitEs('');
                                }
                              }}
                              
                              placeholder=""
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="bg-[#003366] text-white px-3 py-1 rounded font-bold text-sm">EN</div>
                            <input 
                              type="text" 
                              value={produtoUnitEn} 
                              onChange={(e) => setProdutoUnitEn(e.target.value)} 
                              placeholder=""
                              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                            />
                            <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="bg-[#CC0000] text-white px-3 py-1 rounded font-bold text-sm">ES</div>
                            <input 
                              type="text" 
                              value={produtoUnitEs} 
                              onChange={(e) => setProdutoUnitEs(e.target.value)} 
                              placeholder=""
                              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                            />
                            <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                          </div>
                        </div>

                        {/* Permitir impressão com pagamento em aberto */}
                        <div className="flex items-center gap-4">
                          <div 
                            onClick={() => setProdutoAllowPrintWithOpenPayment(!produtoAllowPrintWithOpenPayment)}
                            className={cn(
                              "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                              produtoAllowPrintWithOpenPayment ? "bg-emerald-500" : "bg-slate-200"
                            )}
                          >
                            <div className={cn(
                              "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                              produtoAllowPrintWithOpenPayment ? "right-1" : "left-1"
                            )} />
                          </div>
                          <span className="text-sm font-bold text-slate-700">Permitir a impressão da credencial com o pagamento em aberto</span>
                        </div>

                        {/* Quantidades */}
                        <div className="grid grid-cols-2 gap-8">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Quantidade Mínima</label>
                            <input 
                              type="number" 
                              maxLength={5}
                              value={produtoMinQuantity}
                              onChange={(e) => setProdutoMinQuantity(e.target.value.slice(0, 5))}
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Quantidade Máxima</label>
                            <input 
                              type="number" 
                              maxLength={5}
                              value={produtoMaxQuantity}
                              onChange={(e) => setProdutoMaxQuantity(e.target.value.slice(0, 5))}
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Sacado</label>
                          <select
                            value={produtoSacado}
                            onChange={(e) => setProdutoSacado(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                          >
                            <option value="Expositor">Expositor</option>
                            <option value="Prestador">Prestador</option>
                          </select>
                        </div>

                        {/* Formas de pagamento nacional */}
                        <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-500">Formas de pagamento nacional</label>
                          <div className="flex flex-wrap gap-6">
                            {Object.entries({
                              itau: 'Boleto Itaú',
                              santander: 'Boleto Santander',
                              credit: 'Cartão de crédito',
                              pix: 'PIX'
                            }).map(([key, label]) => (
                              <div key={`prod-nat-${key}`} className="flex items-center gap-2">
                                <div 
                                  onClick={() => setProdutoNationalPaymentMethods(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
                                  className={cn(
                                    "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                    produtoNationalPaymentMethods[key as keyof typeof produtoNationalPaymentMethods] ? "bg-emerald-500" : "bg-slate-200"
                                  )}
                                >
                                  <div className={cn(
                                    "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                    produtoNationalPaymentMethods[key as keyof typeof produtoNationalPaymentMethods] ? "right-1" : "left-1"
                                  )} />
                                </div>
                                <span className="text-sm font-bold text-slate-700">{label}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Formas de pagamento internacional */}
                        <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-500">Formas de pagamento internacional</label>
                          <div className="flex flex-wrap gap-6">
                            {Object.entries({
                              itau: 'Boleto Itaú',
                              santander: 'Boleto Santander',
                              credit: 'Cartão de crédito',
                              pix: 'PIX'
                            }).map(([key, label]) => (
                              <div key={`prod-int-${key}`} className="flex items-center gap-2">
                                <div 
                                  onClick={() => setProdutoInternationalPaymentMethods(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
                                  className={cn(
                                    "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                    produtoInternationalPaymentMethods[key as keyof typeof produtoInternationalPaymentMethods] ? "bg-emerald-500" : "bg-slate-200"
                                  )}
                                >
                                  <div className={cn(
                                    "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                    produtoInternationalPaymentMethods[key as keyof typeof produtoInternationalPaymentMethods] ? "right-1" : "left-1"
                                  )} />
                                </div>
                                <span className="text-sm font-bold text-slate-700">{label}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Centro de Custo */}
                        <div className="space-y-4 border-t border-slate-100 pt-6">
                          <div className="flex items-center gap-4">
                            <div 
                              onClick={() => setProdutoEnableCostCenter(!produtoEnableCostCenter)}
                              className={cn(
                                "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                                produtoEnableCostCenter ? "bg-emerald-500" : "bg-slate-200"
                              )}
                            >
                              <div className={cn(
                                "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                                produtoEnableCostCenter ? "right-1" : "left-1"
                              )} />
                            </div>
                            <span className="text-sm font-bold text-slate-700">Habilitar códigos de centro de custo</span>
                          </div>

                          {produtoEnableCostCenter && (
                            <div className="grid grid-cols-2 gap-6 mt-4">
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500">Centro de custo</label>
                                <input 
                                  type="text" 
                                  maxLength={20}
                                  value={produtoCostCenter}
                                  onChange={(e) => setProdutoCostCenter(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500">Código de orçamento</label>
                                <input 
                                  type="text" 
                                  maxLength={20}
                                  value={produtoBudgetCode}
                                  onChange={(e) => setProdutoBudgetCode(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500">Centro de resultado</label>
                                <input 
                                  type="text" 
                                  maxLength={20}
                                  value={produtoResultCenter}
                                  onChange={(e) => setResultCenter(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500">
                                  Código do {editingFormName?.startsWith('produtos_novos') ? 'produto' : 'serviço'}
                                </label>
                                <input 
                                  type="text" 
                                  maxLength={20}
                                  value={produtoProductCode}
                                  onChange={(e) => setProdutoProductCode(e.target.value)}
                                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Valores e Vigência */}
                        <div className="border-t border-slate-100 pt-6 space-y-4">
                          <h3 className="text-sm font-bold text-slate-900">Valores e Vigências</h3>
                          <div className="grid grid-cols-4 gap-4 items-end">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">Data vigente</label>
                              <input 
                                type="text" 
                                value={newProdutoVigenciaData}
                                onChange={(e) => setNewProdutoVigenciaData(e.target.value)}
                                placeholder="DD/MM/AAAA" 
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">Valor R$</label>
                              <input 
                                type="text" 
                                value={newProdutoVigenciaBRL}
                                onChange={(e) => setNewProdutoVigenciaBRL(e.target.value)}
                                placeholder="0,00" 
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">Valor $</label>
                              <input 
                                type="text" 
                                value={newProdutoVigenciaUSD}
                                onChange={(e) => setNewProdutoVigenciaUSD(e.target.value)}
                                placeholder="0,00" 
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                            <div className="flex items-end gap-2">
                              <div className="space-y-2 flex-1">
                                <label className="text-xs font-bold text-slate-500 block">Valor €</label>
                                <input 
                                  type="text" 
                                  value={newProdutoVigenciaEUR}
                                  onChange={(e) => setNewProdutoVigenciaEUR(e.target.value)}
                                  placeholder="0,00" 
                                  className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                                />
                              </div>
                              <div className="h-[38px] flex items-center justify-center">
                                <Plus 
                                  className="w-5 h-5 text-emerald-500 cursor-pointer hover:text-emerald-600 transition-colors" 
                                  onClick={handleAddProdutoVigencia}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {produtoVigencias.length > 0 && (
                          <div className="border border-slate-100 rounded-xl overflow-hidden mt-6">
                            <table className="w-full text-left text-sm">
                              <thead className="bg-slate-50">
                                <tr>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Data vigente</th>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Valor R$</th>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Valor $</th>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Valor €</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {produtoVigencias.map((vig) => (
                                  <tr key={vig.id}>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.data}</td>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.valorBRL}</td>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.valorUSD}</td>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.valorEUR}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        <div className="flex items-center gap-3 mt-6">
                          <button 
                            onClick={handleSaveProduct}
                            className="bg-emerald-500 hover:bg-emerald-600 transition-colors text-white px-8 py-2 rounded-lg font-bold text-sm"
                          >
                            Salvar
                          </button>
                          <button 
                            onClick={() => setIsAddingProduct(false)}
                            className="bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600 px-8 py-2 rounded-lg font-bold text-sm"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Solicitação de dados Section */}
        {editingFormName?.startsWith('dados_uploads') && (
          <div className="mt-8 bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
            <div 
              className="p-8 flex items-center justify-between cursor-pointer select-none"
              onClick={() => setIsDataRequestOpen(!isDataRequestOpen)}
            >
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold text-slate-900">Solicitação de dados</h2>
                {isDataRequestFilled ? (
                  <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Preenchido</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-slate-100 text-slate-500 px-3 py-1 rounded-full border border-slate-200">
                    <Circle className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Não preenchido</span>
                  </div>
                )}
              </div>
              <ChevronRight className={cn("w-6 h-6 text-slate-300 transition-transform", isDataRequestOpen && "rotate-90")} />
            </div>

            <AnimatePresence initial={false}>
              {isDataRequestOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="px-8 pb-8 space-y-6">
                    {dataRequestFields.map((field, index) => (
                      <div key={field.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-slate-900">Pergunta {index + 1}</h3>
                          <button 
                            onClick={() => {
                              setDataRequestFields(prev => prev.filter(f => f.id !== field.id));
                              if (dataRequestFields.length === 1) setIsDataRequestFilled(false);
                            }}
                            className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tipo de Input</label>
                            <select
                              value={field.type}
                              onChange={(e) => {
                                const newFields = [...dataRequestFields];
                                newFields[index].type = e.target.value as any;
                                setDataRequestFields(newFields);
                              }}
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                            >
                              <option value="text">Texto</option>
                              <option value="single_choice">Escolha única</option>
                              <option value="multiple_choice">Múltipla escolha</option>
                            </select>
                          </div>
                          
                          <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                              <div 
                                onClick={() => {
                                  const newFields = [...dataRequestFields];
                                  newFields[index].isMandatory = !newFields[index].isMandatory;
                                  setDataRequestFields(newFields);
                                }}
                                className={cn(
                                  "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                  field.isMandatory ? "bg-emerald-500" : "bg-slate-200"
                                )}
                              >
                                <div className={cn(
                                  "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                  field.isMandatory ? "right-1" : "left-1"
                                )} />
                              </div>
                              <span className="text-xs font-bold text-slate-700">Obrigatório</span>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <div 
                                onClick={() => {
                                  const newFields = [...dataRequestFields];
                                  newFields[index].isActive = !newFields[index].isActive;
                                  setDataRequestFields(newFields);
                                }}
                                className={cn(
                                  "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                  field.isActive ? "bg-emerald-500" : "bg-slate-200"
                                )}
                              >
                                <div className={cn(
                                  "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                  field.isActive ? "right-1" : "left-1"
                                )} />
                              </div>
                              <span className="text-xs font-bold text-slate-700">Ativo</span>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nome do Campo (PT)</label>
                              <button 
                                onClick={async () => {
                                  if (!field.namePt) return;
                                  setIsTranslating(true);
                                  const [en, es] = await Promise.all([
                                    translateText(field.namePt, 'English'),
                                    translateText(field.namePt, 'Spanish')
                                  ]);
                                  const newFields = [...dataRequestFields];
                                  if (en) newFields[index].nameEn = en;
                                  if (es) newFields[index].nameEs = es;
                                  setDataRequestFields(newFields);
                                  setIsTranslating(false);
                                }}
                                disabled={isTranslating || !field.namePt}
                                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 disabled:opacity-50"
                              >
                                {isTranslating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                                Traduzir
                              </button>
                            </div>
                            <input 
                              type="text" 
                              value={field.namePt}
                              onChange={(e) => {
                                const newFields = [...dataRequestFields];
                                newFields[index].namePt = e.target.value;
                                setDataRequestFields(newFields);
                              }}
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              placeholder="Ex: Qual o seu cargo?"
                            />
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nome do Campo (EN)</label>
                              <input 
                                type="text" 
                                value={field.nameEn}
                                onChange={(e) => {
                                  const newFields = [...dataRequestFields];
                                  newFields[index].nameEn = e.target.value;
                                  setDataRequestFields(newFields);
                                }}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nome do Campo (ES)</label>
                              <input 
                                type="text" 
                                value={field.nameEs}
                                onChange={(e) => {
                                  const newFields = [...dataRequestFields];
                                  newFields[index].nameEs = e.target.value;
                                  setDataRequestFields(newFields);
                                }}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    <button 
                      onClick={() => {
                        setDataRequestFields(prev => [...prev, {
                          id: Math.random().toString(36).substr(2, 9),
                          type: 'text',
                          namePt: '',
                          nameEn: '',
                          nameEs: '',
                          isMandatory: false,
                          isActive: true
                        }]);
                        setIsDataRequestFilled(true);
                      }}
                      className="w-full py-4 border-2 border-dashed border-slate-200 rounded-xl text-slate-500 font-bold hover:border-emerald-500 hover:text-emerald-500 transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                      Adicionar Pergunta
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Upload Section */}
        {editingFormName?.startsWith('dados_uploads') && (
        <div className="mt-8 bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          <div 
            className="p-8 flex items-center justify-between cursor-pointer select-none"
            onClick={() => setIsUploadOpen(!isUploadOpen)}
          >
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold text-slate-900">Upload</h2>
              {isUploadFilled ? (
                <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">PREENCHIDO</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-slate-50 text-slate-500 px-3 py-1 rounded-full border border-slate-200">
                  <Circle className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">NÃO PREENCHIDO</span>
                </div>
              )}
            </div>
            <ChevronRight className={cn("w-6 h-6 text-slate-300 transition-transform", isUploadOpen && "rotate-90")} />
          </div>

          <AnimatePresence initial={false}>
            {isUploadOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="px-8 pb-8 space-y-8">
                  {/* List of Saved Uploads */}
                  {savedUploads.length > 0 && (
                    <div className="space-y-3">
                      {savedUploads.map((upload) => (
                        <div 
                          key={upload.id} 
                          className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 group hover:border-emerald-200 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{upload.namePt}</p>
                              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                                {upload.maxWeight} KB • {upload.allowPdf && 'PDF '}{upload.allowJpeg && 'JPEG '}{upload.allowPng && 'PNG'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => {
                                setSavedUploads(prev => prev.filter(u => u.id !== upload.id));
                                if (savedUploads.length === 1) setIsUploadFilled(false);
                              }}
                              className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!isAddingUpload ? (
                    <button 
                      onClick={() => setIsAddingUpload(true)}
                      className="flex items-center gap-2 text-emerald-500 font-bold text-sm hover:text-emerald-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Adicionar upload
                    </button>
                  ) : (
                    <div className="space-y-8 border-t border-slate-100 pt-8">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-bold text-slate-900">Novo Upload</h3>
                        <button 
                          onClick={() => setIsAddingUpload(false)}
                          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                        >
                          <X className="w-5 h-5 text-slate-400" />
                        </button>
                      </div>

                      {/* Nome do upload */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Nome do upload Português</label>
                          <input 
                            type="text" 
                            value={uploadNamePt} 
                            onChange={(e) => {
                              const val = e.target.value;
                              setUploadNamePt(val);
                              if (val.trim() === '') {
                                setUploadNameEn('');
                                setUploadNameEs('');
                              }
                            }}
                            
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                          />
                        </div>
                        <div className="space-y-4">
                          <div className="flex items-center gap-4">
                            <div className="bg-[#003366] text-white px-3 py-1 rounded font-bold text-sm">EN</div>
                            <input 
                              type="text" 
                              value={uploadNameEn} 
                              onChange={(e) => setUploadNameEn(e.target.value)} 
                              placeholder=""
                              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                            />
                            <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="bg-[#CC0000] text-white px-3 py-1 rounded font-bold text-sm">ES</div>
                            <input 
                              type="text" 
                              value={uploadNameEs} 
                              onChange={(e) => setUploadNameEs(e.target.value)} 
                              placeholder=""
                              className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                            />
                            <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                          </div>
                        </div>
                      </div>

                      {/* Descrição do upload */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500">Descrição do upload</label>
                        <textarea 
                          value={uploadDescription}
                          onChange={(e) => setUploadDescription(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 min-h-[100px]"
                        />
                      </div>

                      {/* Seletores de ativação */}
                      <div className="space-y-4">
                        <label className="text-xs font-bold text-slate-500">Formatos permitidos</label>
                        <div className="flex gap-8">
                          <div className="flex items-center gap-3">
                            <div 
                              onClick={() => setUploadAllowPdf(!uploadAllowPdf)}
                              className={cn(
                                "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                uploadAllowPdf ? "bg-emerald-500" : "bg-slate-200"
                              )}
                            >
                              <div className={cn(
                                "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                uploadAllowPdf ? "right-1" : "left-1"
                              )} />
                            </div>
                            <span className="text-sm font-bold text-slate-700">PDF</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div 
                              onClick={() => setUploadAllowJpeg(!uploadAllowJpeg)}
                              className={cn(
                                "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                uploadAllowJpeg ? "bg-emerald-500" : "bg-slate-200"
                              )}
                            >
                              <div className={cn(
                                "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                uploadAllowJpeg ? "right-1" : "left-1"
                              )} />
                            </div>
                            <span className="text-sm font-bold text-slate-700">JPEG</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <div 
                              onClick={() => setUploadAllowPng(!uploadAllowPng)}
                              className={cn(
                                "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                uploadAllowPng ? "bg-emerald-500" : "bg-slate-200"
                              )}
                            >
                              <div className={cn(
                                "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                uploadAllowPng ? "right-1" : "left-1"
                              )} />
                            </div>
                            <span className="text-sm font-bold text-slate-700">PNG</span>
                          </div>
                        </div>
                      </div>

                      {/* Peso máximo */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500">Peso máximo do arquivo (Kbs)</label>
                        <input 
                          type="text" 
                          maxLength={6}
                          value={uploadMaxWeight}
                          onChange={(e) => setUploadMaxWeight(e.target.value.replace(/\D/g, ''))}
                          placeholder="Ex: 5000"
                          className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                        />
                      </div>

                      <div className="flex items-center gap-3 pt-4">
                        <button 
                          onClick={handleSaveUpload}
                          className="bg-emerald-500 hover:bg-emerald-600 transition-colors text-white px-8 py-2 rounded-lg font-bold text-sm"
                        >
                          Salvar
                        </button>
                        <button 
                          onClick={() => setIsAddingUpload(false)}
                          className="bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600 px-8 py-2 rounded-lg font-bold text-sm"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {/* Downloads Section */}
        {editingFormName?.startsWith('downloads') && (
          <div className="mt-8 bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
            <div 
              className="p-8 flex items-center justify-between cursor-pointer select-none"
              onClick={() => setIsDownloadsOpen(!isDownloadsOpen)}
            >
              <div className="flex items-center gap-4">
                <h2 className="text-2xl font-bold text-slate-900">Downloads</h2>
                {isDownloadsFilled ? (
                  <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Preenchido</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-slate-100 text-slate-500 px-3 py-1 rounded-full border border-slate-200">
                    <Circle className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Não preenchido</span>
                  </div>
                )}
              </div>
              <ChevronRight className={cn("w-6 h-6 text-slate-300 transition-transform", isDownloadsOpen && "rotate-90")} />
            </div>

            <AnimatePresence initial={false}>
              {isDownloadsOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="px-8 pb-8 space-y-6">
                    {downloadFields.map((field, index) => (
                      <div key={field.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-slate-900">Arquivo {index + 1}</h3>
                          <button 
                            onClick={() => {
                              setDownloadFields(prev => prev.filter(f => f.id !== field.id));
                              if (downloadFields.length === 1) setIsDownloadsFilled(false);
                            }}
                            className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        
                        <div className="flex items-center gap-6">
                          <div className="flex items-center gap-2">
                            <div 
                              onClick={() => {
                                const newFields = [...downloadFields];
                                newFields[index].isActive = !newFields[index].isActive;
                                setDownloadFields(newFields);
                              }}
                              className={cn(
                                "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                field.isActive ? "bg-emerald-500" : "bg-slate-200"
                              )}
                            >
                              <div className={cn(
                                "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                field.isActive ? "right-1" : "left-1"
                              )} />
                            </div>
                            <span className="text-xs font-bold text-slate-700">Ativo</span>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nome do Arquivo (PT)</label>
                              <button 
                                onClick={async () => {
                                  if (!field.namePt) return;
                                  setIsTranslating(true);
                                  const [en, es] = await Promise.all([
                                    translateText(field.namePt, 'English'),
                                    translateText(field.namePt, 'Spanish')
                                  ]);
                                  const newFields = [...downloadFields];
                                  if (en) newFields[index].nameEn = en;
                                  if (es) newFields[index].nameEs = es;
                                  setDownloadFields(newFields);
                                  setIsTranslating(false);
                                }}
                                disabled={isTranslating || !field.namePt}
                                className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 disabled:opacity-50"
                              >
                                {isTranslating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Wand2 className="w-3 h-3" />}
                                Traduzir
                              </button>
                            </div>
                            <input 
                              type="text" 
                              value={field.namePt}
                              onChange={(e) => {
                                const newFields = [...downloadFields];
                                newFields[index].namePt = e.target.value;
                                setDownloadFields(newFields);
                              }}
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              placeholder="Ex: Manual do Expositor"
                            />
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nome do Arquivo (EN)</label>
                              <input 
                                type="text" 
                                value={field.nameEn}
                                onChange={(e) => {
                                  const newFields = [...downloadFields];
                                  newFields[index].nameEn = e.target.value;
                                  setDownloadFields(newFields);
                                }}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nome do Arquivo (ES)</label>
                              <input 
                                type="text" 
                                value={field.nameEs}
                                onChange={(e) => {
                                  const newFields = [...downloadFields];
                                  newFields[index].nameEs = e.target.value;
                                  setDownloadFields(newFields);
                                }}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Arquivo (Upload)</label>
                            <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center gap-2 bg-white hover:border-emerald-500 transition-colors cursor-pointer">
                              <input 
                                type="file" 
                                className="hidden" 
                                id={`file-upload-${field.id}`}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const newFields = [...downloadFields];
                                    newFields[index].file = file;
                                    setDownloadFields(newFields);
                                  }
                                }}
                              />
                              <label htmlFor={`file-upload-${field.id}`} className="flex flex-col items-center cursor-pointer w-full">
                                <Download className="w-8 h-8 text-slate-400 mb-2" />
                                <span className="text-sm font-bold text-slate-700 text-center">
                                  {field.file ? field.file.name : 'Clique para selecionar ou arraste o arquivo aqui'}
                                </span>
                                <span className="text-xs text-slate-500 mt-1">PDF, DOC, DOCX, XLS, XLSX (Máx 10MB)</span>
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    <button 
                      onClick={() => {
                        setDownloadFields(prev => [...prev, {
                          id: Math.random().toString(36).substr(2, 9),
                          namePt: '',
                          nameEn: '',
                          nameEs: '',
                          file: null,
                          isActive: true
                        }]);
                        setIsDownloadsFilled(true);
                      }}
                      className="w-full py-4 border-2 border-dashed border-slate-200 rounded-xl text-slate-500 font-bold hover:border-emerald-500 hover:text-emerald-500 transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus className="w-5 h-5" />
                      Adicionar Arquivo
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Credenciais */}
        {(editingFormName?.startsWith('credenciais') || editingFormName?.startsWith('indicacao_unico') || editingFormName?.startsWith('indicacao_varios')) && (
        <div className="mt-8 bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
          <div 
            className="p-8 flex items-center justify-between cursor-pointer select-none"
            onClick={() => setIsCredenciaisOpen(!isCredenciaisOpen)}
          >
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold text-slate-900">Credenciais</h2>
              {isCredenciaisFilled ? (
                <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Preenchido</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-slate-100 text-slate-500 px-3 py-1 rounded-full border border-slate-200">
                  <Circle className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Não preenchido</span>
                </div>
              )}
            </div>
            <ChevronRight className={cn("w-6 h-6 text-slate-300 transition-transform", isCredenciaisOpen && "rotate-90")} />
          </div>

          <AnimatePresence initial={false}>
            {isCredenciaisOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="px-8 pb-8 space-y-8">
                  {/* List of Saved Credentials */}
                  {savedCredentials.length > 0 && (
                    <div className="space-y-3">
                      {savedCredentials.map((cred) => (
                        <div 
                          key={cred.id} 
                          className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 group hover:border-emerald-200 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{cred.name}</p>
                              <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">
                                {cred.type} • {cred.active ? 'Ativo' : 'Inativo'} • {cred.limitCalculation}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => {
                                setSavedCredentials(prev => prev.filter(c => c.id !== cred.id));
                                if (savedCredentials.length === 1) setIsCredenciaisFilled(false);
                              }}
                              className="p-2 hover:bg-red-50 rounded-lg text-red-500 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {!isAddingCredential ? (
                    <button 
                      onClick={() => setIsAddingCredential(true)}
                      className="flex items-center gap-2 text-emerald-500 font-bold text-sm hover:text-emerald-600 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      Adicionar credencial
                    </button>
                  ) : (
                    <div className="space-y-8 border-t border-slate-100 pt-8">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-bold text-slate-900">Nova Credencial</h3>
                        <button 
                          onClick={() => setIsAddingCredential(false)}
                          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                        >
                          <X className="w-5 h-5 text-slate-400" />
                        </button>
                      </div>
                      {/* Tipo de Credencial */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500">Tipo de credencial</label>
                        <select 
                          value={credentialType}
                          onChange={(e) => setCredentialType(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                        >
                          {CREDENTIAL_TYPES.map(type => (
                            <option key={type} value={type}>{type}</option>
                          ))}
                        </select>
                      </div>
                      {/* Nome da Credencial */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Nome da credencial</label>
                          <input 
                            type="text" 
                            value={credentialName}
                            onChange={(e) => {
                              const val = e.target.value;
                              setCredentialName(val);
                              if (val.trim() === '') {
                                setCredentialNameEn('');
                                setCredentialNameEs('');
                              }
                            }}
                            
                            placeholder=""
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                          />
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="bg-[#003366] text-white px-3 py-1 rounded font-bold text-sm">EN</div>
                          <input 
                            type="text" 
                            value={credentialNameEn} 
                            onChange={(e) => setCredentialNameEn(e.target.value)} 
                            placeholder=""
                            className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                          />
                          <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="bg-[#CC0000] text-white px-3 py-1 rounded font-bold text-sm">ES</div>
                          <input 
                            type="text" 
                            value={credentialNameEs} 
                            onChange={(e) => setCredentialNameEs(e.target.value)} 
                            placeholder=""
                            className="text-lg font-bold text-slate-800 bg-transparent outline-none flex-1" 
                          />
                          <Edit2 className="w-4 h-4 text-emerald-500 cursor-pointer" />
                        </div>
                      </div>

                      {/* Ativo e Cálculo */}
                      <div className="grid grid-cols-2 gap-8">
                        <div className="flex items-center gap-4">
                          <div 
                            onClick={() => setCredentialActive(!credentialActive)}
                            className={cn(
                              "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                              credentialActive ? "bg-emerald-500" : "bg-slate-200"
                            )}
                          >
                            <div className={cn(
                              "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                              credentialActive ? "right-1" : "left-1"
                            )} />
                          </div>
                          <span className="text-sm font-bold text-slate-700">Ativo</span>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Cálculo para limite</label>
                          <select 
                            value={limitCalculation}
                            onChange={(e) => setLimitCalculation(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                          >
                            <option value="Credenciais com custo">Credenciais com custo</option>
                            <option value="Credenciais por m²">Credenciais por m²</option>
                            <option value="Quantidade fixa por estante">Quantidade fixa por estante</option>
                            <option value="Quantidade fixa por evento">Quantidade fixa por evento</option>
                            <option value="Credenciais gratuitas">Credenciais gratuitas</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Fator de cálculo</label>
                          <input 
                            type="text" 
                            value={calculationFactor}
                            onChange={(e) => setCalculationFactor(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Quantidade máxima de gratuitas</label>
                          <input 
                            type="text" 
                            value={maxFreeQuantity}
                            onChange={(e) => setMaxFreeQuantity(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Permite acima do limite</label>
                          <select 
                            value={allowAboveLimit}
                            onChange={(e) => setAllowAboveLimit(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                          >
                            <option value="SIM">SIM</option>
                            <option value="NÃO">NÃO</option>
                            <option value="SOMENTE COM AUTORIZAÇÃO">SOMENTE COM AUTORIZAÇÃO</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Limite máximo de credenciais pagas</label>
                          <input 
                            type="text" 
                            value={maxPaidLimit}
                            onChange={(e) => setMaxPaidLimit(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Sacado</label>
                          <select
                            value={credentialSacado}
                            onChange={(e) => setCredentialSacado(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                          >
                            <option value="Expositor">Expositor</option>
                            <option value="Prestador">Prestador</option>
                          </select>
                        </div>
                      </div>

                      {/* Formas de Pagamento */}
                      <div className="space-y-6">
                        <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-500">Formas de pagamento nacional</label>
                          <div className="flex flex-wrap gap-6">
                            {Object.entries({
                              itau: 'Boleto Itaú',
                              santander: 'Boleto Santander',
                              credit: 'Cartão de crédito',
                              pix: 'PIX'
                            }).map(([key, label]) => (
                              <div key={`nat-${key}`} className="flex items-center gap-2">
                                <div 
                                  onClick={() => setCredentialNationalPayments(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
                                  className={cn(
                                    "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                    credentialNationalPayments[key as keyof typeof credentialNationalPayments] ? "bg-emerald-500" : "bg-slate-200"
                                  )}
                                >
                                  <div className={cn(
                                    "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                    credentialNationalPayments[key as keyof typeof credentialNationalPayments] ? "right-1" : "left-1"
                                  )} />
                                </div>
                                <span className="text-sm font-bold text-slate-700">{label}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <label className="text-xs font-bold text-slate-500">Formas de pagamento internacional</label>
                          <div className="flex flex-wrap gap-6">
                            {Object.entries({
                              itau: 'Boleto Itaú',
                              santander: 'Boleto Santander',
                              credit: 'Cartão de crédito',
                              pix: 'PIX'
                            }).map(([key, label]) => (
                              <div key={`int-${key}`} className="flex items-center gap-2">
                                <div 
                                  onClick={() => setCredentialInternationalPayments(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))}
                                  className={cn(
                                    "w-10 h-5 rounded-full relative cursor-pointer transition-colors",
                                    credentialInternationalPayments[key as keyof typeof credentialInternationalPayments] ? "bg-emerald-500" : "bg-slate-200"
                                  )}
                                >
                                  <div className={cn(
                                    "absolute top-1 w-3 h-3 bg-white rounded-full transition-all",
                                    credentialInternationalPayments[key as keyof typeof credentialInternationalPayments] ? "right-1" : "left-1"
                                  )} />
                                </div>
                                <span className="text-sm font-bold text-slate-700">{label}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Centro de Custo */}
                      <div className="border-t border-slate-100 pt-6 space-y-4">
                        <div className="flex items-center gap-4">
                          <div 
                            onClick={() => setCredentialEnableCostCenter(!credentialEnableCostCenter)}
                            className={cn(
                              "w-12 h-6 rounded-full relative cursor-pointer transition-colors",
                              credentialEnableCostCenter ? "bg-emerald-500" : "bg-slate-200"
                            )}
                          >
                            <div className={cn(
                              "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                              credentialEnableCostCenter ? "right-1" : "left-1"
                            )} />
                          </div>
                          <span className="text-sm font-bold text-slate-700">Habilitar códigos de centro de custo</span>
                        </div>

                        {credentialEnableCostCenter && (
                          <div className="grid grid-cols-2 gap-6 mt-4">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">Centro de custo</label>
                              <input 
                                type="text" 
                                maxLength={20}
                                value={credentialCostCenter}
                                onChange={(e) => setCredentialCostCenter(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">Código de orçamento</label>
                              <input 
                                type="text" 
                                maxLength={20}
                                value={credentialBudgetCode}
                                onChange={(e) => setCredentialBudgetCode(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">Centro de resultado</label>
                              <input 
                                type="text" 
                                maxLength={20}
                                value={credentialResultCenter}
                                onChange={(e) => setCredentialResultCenter(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500">Código do produto</label>
                              <input 
                                type="text" 
                                maxLength={20}
                                value={credentialProductCode}
                                onChange={(e) => setCredentialProductCode(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Modelos de PDF e Etiqueta */}
                      <div className="grid grid-cols-3 gap-6 border-t border-slate-100 pt-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Modelo de PDF Online</label>
                          <select 
                            value={pdfOnlineModel}
                            onChange={(e) => setPdfOnlineModel(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                          >
                            <option value="NÃO APLICADO">NÃO APLICADO</option>
                            <option value="Modelo 1">Modelo 1</option>
                            <option value="Modelo 2">Modelo 2</option>
                            <option value="Modelo 3">Modelo 3</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Modelo de PDF Local</label>
                          <select 
                            value={pdfLocalModel}
                            onChange={(e) => setPdfLocalModel(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                          >
                            <option value="NÃO APLICADO">NÃO APLICADO</option>
                            <option value="Modelo 1">Modelo 1</option>
                            <option value="Modelo 2">Modelo 2</option>
                            <option value="Modelo 3">Modelo 3</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500">Modelo de etiqueta</label>
                          <select 
                            value={labelModel}
                            onChange={(e) => setLabelModel(e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                          >
                            <option value="NÃO APLICADO">NÃO APLICADO</option>
                            <option value="Modelo 1">Modelo 1</option>
                            <option value="Modelo 2">Modelo 2</option>
                            <option value="Modelo 3">Modelo 3</option>
                          </select>
                        </div>
                      </div>

                      {/* Campos de preenchimento */}
                      <div className="border-t border-slate-100 pt-6 space-y-4">
                        <h3 className="text-sm font-bold text-slate-900">Campos de preenchimento da credencial</h3>
                        <div className="flex flex-col gap-3">
                          {[
                            { id: 'fullName', label: 'NOME COMPLETO', alwaysMandatory: true },
                            { id: 'nameOnCredential', label: 'NOME NA CREDENCIAL', alwaysMandatory: false },
                            { id: 'cpfPassport', label: 'CPF/PASSAPORTE', alwaysMandatory: true },
                            { id: 'company', label: 'EMPRESA', alwaysMandatory: true },
                            { id: 'companyOnCredential', label: 'EMPRESA NA CREDENCIAL', alwaysMandatory: false },
                            { id: 'cellphone', label: 'CELULAR', alwaysMandatory: false },
                            { id: 'email', label: 'E-MAIL', alwaysMandatory: false },
                            { id: 'photo', label: 'FOTO', alwaysMandatory: false },
                          ].map((fieldInfo) => {
                            const config = credentialFields[fieldInfo.id];
                            const { enabled, mandatory } = config;
                            return (
                              <div key={fieldInfo.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                                <span className="text-sm font-medium text-slate-700">
                                  {fieldInfo.label} {fieldInfo.alwaysMandatory && <span className="text-[10px] text-slate-400 font-normal ml-1">(sempre obrigatório)</span>}
                                </span>
                                <div className="flex items-center gap-6">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Habilitar</span>
                                    <button 
                                      onClick={() => !fieldInfo.alwaysMandatory && setCredentialFields(prev => ({ ...prev, [fieldInfo.id]: { ...prev[fieldInfo.id], enabled: !enabled } }))}
                                      disabled={fieldInfo.alwaysMandatory}
                                      className={cn(
                                        "w-8 h-4 rounded-full transition-colors relative",
                                        enabled ? "bg-emerald-500" : "bg-slate-300",
                                        fieldInfo.alwaysMandatory && "opacity-50 cursor-not-allowed"
                                      )}
                                    >
                                      <div className={cn(
                                        "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all",
                                        enabled ? "right-0.5" : "left-0.5"
                                      )} />
                                    </button>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Obrigatório</span>
                                    <button 
                                      onClick={() => !fieldInfo.alwaysMandatory && setCredentialFields(prev => ({ ...prev, [fieldInfo.id]: { ...prev[fieldInfo.id], mandatory: !mandatory } }))}
                                      disabled={fieldInfo.alwaysMandatory}
                                      className={cn(
                                        "w-8 h-4 rounded-full transition-colors relative",
                                        mandatory ? "bg-emerald-500" : "bg-slate-300",
                                        fieldInfo.alwaysMandatory && "opacity-50 cursor-not-allowed"
                                      )}
                                    >
                                      <div className={cn(
                                        "absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all",
                                        mandatory ? "right-0.5" : "left-0.5"
                                      )} />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Controle de Acesso */}
                      <div className="border-t border-slate-100 pt-6 space-y-4">
                        <h3 className="text-sm font-bold text-slate-900">Controle de acesso</h3>
                        <div className="flex gap-4">
                          {['Sem controle', 'Quantidade de acessos', 'Por data', 'Data personalizada'].map((option) => (
                            <button
                              key={option}
                              onClick={() => setAccessControl(option as any)}
                              className={cn(
                                "px-4 py-2 rounded-lg text-sm font-bold transition-all border",
                                accessControl === option 
                                  ? "bg-emerald-500 text-white border-emerald-500 shadow-md shadow-emerald-500/20" 
                                  : "bg-white text-slate-500 border-slate-200 hover:border-emerald-200"
                              )}
                            >
                              {option}
                            </button>
                          ))}
                        </div>

                        {accessControl === 'Quantidade de acessos' && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-4 gap-4">
                              {visitationDays.map((day, index) => (
                                <div key={index} className="bg-slate-50 p-4 rounded-xl space-y-2">
                                  <span className="text-xs font-bold text-slate-500 uppercase">{day.day}</span>
                                  <input 
                                    type="text"
                                    value={day.quantity}
                                    onChange={(e) => {
                                      const newDays = [...visitationDays];
                                      newDays[index].quantity = e.target.value;
                                      setVisitationDays(newDays);
                                    }}
                                    placeholder="Qtd acessos"
                                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {(accessControl === 'Por data' || accessControl === 'Data personalizada') && (
                          <div className="space-y-4">
                            <div className="flex gap-4 items-end">
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Data</label>
                                <input 
                                  type="text"
                                  value={newVisitationDate}
                                  onChange={(e) => setNewVisitationDate(e.target.value)}
                                  placeholder="DD/MM/AAAA"
                                  className="w-40 bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-500 uppercase">Qtd acessos</label>
                                <input 
                                  type="text"
                                  value={newVisitationQty}
                                  onChange={(e) => setNewVisitationQty(e.target.value)}
                                  placeholder="0"
                                  className="w-32 bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20"
                                />
                              </div>
                              <button 
                                onClick={() => {
                                  if (newVisitationDate && newVisitationQty) {
                                    setVisitationDates([...visitationDates, { date: newVisitationDate, quantity: newVisitationQty }]);
                                    setNewVisitationDate('');
                                    setNewVisitationQty('');
                                  }
                                }}
                                className="bg-emerald-500 hover:bg-emerald-600 text-white p-2 rounded-lg transition-colors mb-0.5"
                              >
                                <Plus className="w-5 h-5" />
                              </button>
                            </div>

                            {visitationDates.length > 0 && (
                              <div className="flex flex-wrap gap-3">
                                {visitationDates.map((item, index) => (
                                  <div key={index} className="flex items-center gap-3 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-xl">
                                    <div className="flex flex-col">
                                      <span className="text-[10px] font-bold text-emerald-600 uppercase">Data</span>
                                      <span className="text-sm font-bold text-emerald-700">{item.date}</span>
                                    </div>
                                    <div className="w-px h-8 bg-emerald-200" />
                                    <div className="flex flex-col">
                                      <span className="text-[10px] font-bold text-emerald-600 uppercase">Acessos</span>
                                      <span className="text-sm font-bold text-emerald-700">{item.quantity}</span>
                                    </div>
                                    <button 
                                      onClick={() => setVisitationDates(visitationDates.filter((_, i) => i !== index))}
                                      className="ml-2 text-emerald-400 hover:text-emerald-600 transition-colors"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Vigências e Valores */}
                      <div className="border-t border-slate-100 pt-6 space-y-4">
                        <h3 className="text-sm font-bold text-slate-900">Valores e Vigências</h3>
                        <div className="grid grid-cols-4 gap-4 items-end">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Data vigente</label>
                            <input 
                              type="text" 
                              value={newCredentialVigenciaData}
                              onChange={(e) => setNewCredentialVigenciaData(e.target.value)}
                              placeholder="DD/MM/AAAA" 
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Valor R$</label>
                            <input 
                              type="text" 
                              value={newCredentialVigenciaBRL}
                              onChange={(e) => setNewCredentialVigenciaBRL(e.target.value)}
                              placeholder="0,00" 
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Valor $</label>
                            <input 
                              type="text" 
                              value={newCredentialVigenciaUSD}
                              onChange={(e) => setNewCredentialVigenciaUSD(e.target.value)}
                              placeholder="0,00" 
                              className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                            />
                          </div>
                          <div className="flex items-end gap-2">
                            <div className="space-y-2 flex-1">
                              <label className="text-xs font-bold text-slate-500 block">Valor €</label>
                              <input 
                                type="text" 
                                value={newCredentialVigenciaEUR}
                                onChange={(e) => setNewCredentialVigenciaEUR(e.target.value)}
                                placeholder="0,00" 
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20" 
                              />
                            </div>
                            <div className="h-[38px] flex items-center justify-center">
                              <Plus 
                                className="w-5 h-5 text-emerald-500 cursor-pointer hover:text-emerald-600 transition-colors" 
                                onClick={handleAddCredentialVigencia}
                              />
                            </div>
                          </div>
                        </div>

                        {credentialVigencias.length > 0 && (
                          <div className="border border-slate-100 rounded-xl overflow-hidden mt-6">
                            <table className="w-full text-left text-sm">
                              <thead className="bg-slate-50">
                                <tr>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Data vigente</th>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Valor R$</th>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Valor $</th>
                                  <th className="px-6 py-3 font-bold text-slate-500 text-center">Valor €</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {credentialVigencias.map((vig) => (
                                  <tr key={vig.id}>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.data}</td>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.valorBRL}</td>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.valorUSD}</td>
                                    <td className="px-6 py-4 text-slate-700 text-center">{vig.valorEUR}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-3 mt-6">
                        <button 
                          onClick={handleSaveCredential}
                          className="bg-emerald-500 hover:bg-emerald-600 transition-colors text-white px-8 py-2 rounded-lg font-bold text-sm"
                        >
                          Salvar
                        </button>
                        <button 
                          onClick={() => setIsAddingCredential(false)}
                          className="bg-slate-100 hover:bg-slate-200 transition-colors text-slate-600 px-8 py-2 rounded-lg font-bold text-sm"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {history.length > 0 && (
          <div className="mt-12 bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden p-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Histórico de Alterações</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Data e Hora</th>
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Item Alterado</th>
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Valor Anterior</th>
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Novo Valor</th>
                    <th className="py-4 px-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Usuário</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-4 text-sm text-slate-700 font-medium">{entry.timestamp}</td>
                      <td className="py-4 px-4 text-sm text-slate-700">{entry.item}</td>
                      <td className="py-4 px-4 text-sm text-slate-500 line-through">{entry.oldValue ? new Date(entry.oldValue + 'T00:00:00').toLocaleDateString('pt-BR') : '-'}</td>
                      <td className="py-4 px-4 text-sm text-emerald-600 font-bold">{new Date(entry.newValue + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                      <td className="py-4 px-4 text-sm text-slate-700">{entry.user}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Footer Buttons */}
        <div className="flex justify-end gap-3 pt-8">
          <button 
            onClick={() => setView('config')}
            className="bg-slate-200 text-slate-500 py-2 px-8 rounded-lg font-bold text-sm"
          >
            Salvo
          </button>
          <button 
            onClick={handleSaveForm}
            className="bg-emerald-500 hover:bg-emerald-600 text-white py-2 px-8 rounded-lg font-bold text-sm transition-colors"
          >
            Gravar
          </button>
        </div>
      </div>
    </div>
  );

  const renderManualView = () => {
    const sidebarItems = [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'orders', label: 'Pedidos', icon: ShoppingCart },
      { id: 'profile', label: 'Meu Cadastro', icon: User },
      { id: 'company', label: 'Cadastro da Empresa', icon: Building2 },
      { id: 'terms', label: 'Termos de Responsabilidade', icon: FileText },
      { id: 'support', label: 'Suporte', icon: PhoneCall },
    ];

    return (
      <div className="fixed inset-0 z-[100] flex bg-[#F8FAFC] overflow-hidden">
        {/* Sidebar */}
        <aside className={cn(
          "w-72 bg-white border-r border-slate-200 flex flex-col transition-all duration-300 z-50",
          !isMenuOpen && "-ml-72 lg:ml-0"
        )}>
          <div className="p-8">
            <div className="h-12 w-auto flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                <Package className="w-6 h-6" />
              </div>
              <span className="font-black text-xl tracking-tighter text-slate-900">EXPO<span className="text-emerald-500">SYS</span></span>
            </div>
          </div>

          <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200",
                  activeTab === item.id
                    ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon className={cn("w-5 h-5", activeTab === item.id ? "text-white" : "text-slate-400")} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="p-6 border-t border-slate-100">
            <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Suporte ao Expositor</p>
              <div className="space-y-2">
                <button className="w-full flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-emerald-600 transition-colors">
                  <Mail className="w-4 h-4" />
                  suporte@evento.com.br
                </button>
                <button className="w-full flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-emerald-600 transition-colors">
                  <PhoneCall className="w-4 h-4" />
                  (11) 99999-9999
                </button>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Bar */}
          <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0">
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="lg:hidden p-2 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <Menu className="w-6 h-6 text-slate-600" />
              </button>
              <h1 className="text-lg font-bold text-slate-900 truncate max-w-md">{manualName}</h1>
            </div>

            <div className="flex items-center gap-6">
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-bold text-slate-900">Olá, {thiagoInfo.name}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Expositor Master</span>
              </div>
              <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 font-bold border-2 border-white shadow-sm">
                {thiagoInfo.name.charAt(0)}
              </div>
              <button className="relative p-2 text-slate-400 hover:text-emerald-500 transition-colors">
                <Bell className="w-6 h-6" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </button>
            </div>
          </header>

          {/* Scrollable Content */}
          <main className="flex-1 overflow-y-auto p-8">
            {/* Alert Bar */}
            <div className="mb-8 bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-600">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-900">Complete seu manual</p>
                  <p className="text-xs text-emerald-700">Você ainda tem itens obrigatórios pendentes para preenchimento.</p>
                </div>
              </div>
              <button className="bg-emerald-500 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/20">
                Ver Pendências
              </button>
            </div>

            {activeTab === 'home' && (
              <div className="space-y-12">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Itens Pendentes', value: selectedItems.length, icon: ClipboardList, color: 'text-amber-500', bg: 'bg-amber-50' },
                    { label: 'Pedidos Realizados', value: '0', icon: ShoppingCart, color: 'text-blue-500', bg: 'bg-blue-50' },
                    { label: 'Prazo Médio', value: '12 dias', icon: Clock, color: 'text-emerald-500', bg: 'bg-emerald-50' },
                    { label: 'Mensagens', value: '3', icon: Mail, color: 'text-purple-500', bg: 'bg-purple-50' },
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                      <div className="flex items-center justify-between mb-4">
                        <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center", stat.bg, stat.color)}>
                          <stat.icon className="w-6 h-6" />
                        </div>
                      </div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
                      <p className="text-2xl font-black text-slate-900">{stat.value}</p>
                    </div>
                  ))}
                </div>

                {/* Kanban Section */}
                <div className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Fluxo de Preenchimento</h2>
                      <p className="text-sm text-slate-500 font-medium">Gerencie suas credenciais, formulários e downloads.</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                          type="text" 
                          placeholder="Buscar item..."
                          className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Column: To Do */}
                    <div className="bg-slate-100/50 rounded-3xl p-4 space-y-4 min-h-[500px]">
                      <div className="flex items-center justify-between px-2 mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-slate-400 rounded-full"></div>
                          <h3 className="font-black text-slate-700 uppercase tracking-widest text-[10px]">Fazer</h3>
                          <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded-lg text-[10px] font-black">{selectedItems.length}</span>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        {selectedItems.map((itemId) => {
                          const baseItemId = itemId.split('_copy_')[0];
                          const item = items.find(i => i.id === baseItemId);
                          if (!item) return null;
                          const config = itemsConfig[itemId] || {};
                          
                          return (
                            <motion.div
                              key={itemId}
                              layoutId={itemId}
                              whileHover={{ y: -2, scale: 1.01 }}
                              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                            >
                              <div className="flex justify-between items-start mb-3">
                                <div className="w-9 h-9 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-emerald-50 group-hover:text-emerald-500 transition-colors">
                                  {item.id === 'credenciais' ? <User className="w-4.5 h-4.5" /> : 
                                   item.id === 'dados' ? <Building2 className="w-4.5 h-4.5" /> :
                                   item.id === 'downloads' ? <Download className="w-4.5 h-4.5" /> :
                                   <FileText className="w-4.5 h-4.5" />}
                                </div>
                                {config.isMandatory && (
                                  <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider">Obrigatório</span>
                                )}
                              </div>
                              <h4 className="font-bold text-slate-900 text-sm mb-1 group-hover:text-emerald-600 transition-colors">{config.formTitle || item.label}</h4>
                              <p className="text-[11px] text-slate-500 line-clamp-2 mb-3 leading-relaxed">
                                {item.description}
                              </p>
                              <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                                <div className="flex items-center gap-1.5 text-slate-400">
                                  <Clock className="w-3 h-3" />
                                  <span className="text-[9px] font-black uppercase tracking-tight">Prazo: 25 Mar</span>
                                </div>
                                <div className="w-6 h-6 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all">
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Column: In Progress */}
                    <div className="bg-slate-100/50 rounded-3xl p-4 space-y-4 min-h-[500px]">
                      <div className="flex items-center justify-between px-2 mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                          <h3 className="font-black text-slate-700 uppercase tracking-widest text-[10px]">Fazendo</h3>
                          <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded-lg text-[10px] font-black">0</span>
                        </div>
                      </div>
                      <div className="h-32 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-400 p-6 text-center">
                        <Clock className="w-6 h-6 opacity-20" />
                        <p className="text-[10px] font-bold uppercase tracking-widest">Nenhum item em andamento</p>
                      </div>
                    </div>

                    {/* Column: Done */}
                    <div className="bg-slate-100/50 rounded-3xl p-4 space-y-4 min-h-[500px]">
                      <div className="flex items-center justify-between px-2 mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          <h3 className="font-black text-slate-700 uppercase tracking-widest text-[10px]">Feito</h3>
                          <span className="bg-slate-200 text-slate-600 px-2 py-0.5 rounded-lg text-[10px] font-black">0</span>
                        </div>
                      </div>
                      <div className="h-32 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-400 p-6 text-center">
                        <Check className="w-6 h-6 opacity-20" />
                        <p className="text-[10px] font-bold uppercase tracking-widest">Nenhum item concluído</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secondary Info Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Próximos Prazos</h3>
                    <div className="space-y-4">
                      {selectedItems.slice(0, 3).map((itemId) => {
                        const baseItemId = itemId.split('_copy_')[0];
                        const item = items.find(i => i.id === baseItemId);
                        const config = itemsConfig[itemId] || {};
                        return (
                          <div key={itemId} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-400">
                                <FileText className="w-5 h-5" />
                              </div>
                              <span className="font-bold text-sm text-slate-900">{config.formTitle || item?.label}</span>
                            </div>
                            <span className="text-[10px] font-black text-red-500 uppercase">25 Mar</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-slate-900 p-8 rounded-3xl shadow-xl text-white space-y-6 relative overflow-hidden">
                    <div className="relative z-10 space-y-4">
                      <h3 className="text-xl font-black uppercase tracking-tight">Precisa de Ajuda?</h3>
                      <p className="text-slate-400 text-sm font-medium leading-relaxed">Nossa equipe de suporte está pronta para auxiliar você em todas as etapas da sua participação no evento.</p>
                      <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-black uppercase tracking-widest text-xs transition-all shadow-lg shadow-emerald-500/20">
                        Falar com Suporte
                      </button>
                    </div>
                    <PhoneCall className="absolute -bottom-4 -right-4 w-32 h-32 text-white/5 -rotate-12" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-8">
                <div className="bg-white rounded-3xl p-12 border border-slate-200 shadow-sm text-center space-y-6">
                  <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 mx-auto">
                    <ShoppingCart className="w-10 h-10" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Nenhum Pedido Encontrado</h2>
                    <p className="text-slate-500 font-medium max-w-md mx-auto">Você ainda não realizou nenhum pedido de serviços ou produtos extras para o seu estande.</p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('items')}
                    className="bg-slate-900 hover:bg-emerald-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-xl"
                  >
                    Explorar Serviços
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'support' && (
              <div className="max-w-2xl space-y-8">
                <div className="bg-white rounded-3xl p-10 border border-slate-200 shadow-sm space-y-8">
                  <div className="text-center space-y-4">
                    <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center text-emerald-600 mx-auto">
                      <PhoneCall className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Canais de Atendimento</h2>
                    <p className="text-slate-500 font-medium">Escolha a melhor forma de falar com nossa equipe.</p>
                  </div>

                  <div className="space-y-4">
                    {[
                      { label: 'WhatsApp Suporte', value: '(11) 99999-9999', icon: PhoneCall, color: 'text-emerald-500' },
                      { label: 'E-mail Comercial', value: 'comercial@evento.com.br', icon: Mail, color: 'text-blue-500' },
                      { label: 'E-mail Técnico', value: 'suporte@evento.com.br', icon: Mail, color: 'text-purple-500' },
                    ].map((channel, i) => (
                      <button key={i} className="w-full flex items-center justify-between p-6 bg-slate-50 hover:bg-white border border-transparent hover:border-slate-200 rounded-2xl transition-all group">
                        <div className="flex items-center gap-4">
                          <div className={cn("w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm", channel.color)}>
                            <channel.icon className="w-6 h-6" />
                          </div>
                          <div className="text-left">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{channel.label}</p>
                            <p className="font-bold text-slate-900">{channel.value}</p>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-emerald-500 transition-colors" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}



            {activeTab === 'profile' && (
              <div className="max-w-2xl space-y-8">
                <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-8">
                  <div className="flex items-center gap-6">
                    <div className="w-24 h-24 bg-emerald-500 rounded-3xl flex items-center justify-center text-white text-3xl font-black shadow-xl shadow-emerald-500/20">
                      {thiagoInfo.name.charAt(0)}
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{thiagoInfo.name}</h2>
                      <p className="text-slate-500 font-bold">{thiagoInfo.email}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nome Completo</label>
                      <input type="text" defaultValue={thiagoInfo.name} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">E-mail de Acesso</label>
                      <input type="email" defaultValue={thiagoInfo.email} className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 outline-none focus:ring-2 focus:ring-emerald-500/20 transition-all" />
                    </div>
                  </div>

                  <button className="w-full bg-slate-900 hover:bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-lg">
                    Salvar Alterações
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'company' && (
              <div className="max-w-4xl space-y-8">
                <div className="bg-white rounded-3xl p-10 border border-slate-200 shadow-sm space-y-10">
                  <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
                    <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Dados da Empresa</h2>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Informações Cadastrais</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Razão Social</label>
                      <p className="text-lg font-bold text-slate-900">Expositor Teste 2026 Ltda</p>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">CNPJ</label>
                      <p className="text-lg font-bold text-slate-900">00.000.000/0001-00</p>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Nome Fantasia</label>
                      <p className="text-lg font-bold text-slate-900">Expositor 2026</p>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Telefone</label>
                      <p className="text-lg font-bold text-slate-900">(11) 99999-9999</p>
                    </div>
                    <div className="col-span-full space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Endereço Completo</label>
                      <p className="text-lg font-bold text-slate-900">Av. Paulista, 1000 - São Paulo, SP</p>
                    </div>
                  </div>

                  <button className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all shadow-lg shadow-emerald-500/20">
                    Solicitar Alteração de Dados
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'terms' && (
              <div className="max-w-4xl space-y-8">
                <div className="bg-white rounded-3xl p-10 border border-slate-200 shadow-sm space-y-8">
                  <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
                    <div className="w-12 h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Termos de Responsabilidade</h2>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Regras e Regulamentos</p>
                    </div>
                  </div>

                  <div className="prose prose-slate max-w-none">
                    <div className="whitespace-pre-wrap leading-relaxed text-slate-600 font-medium">
                      {texts.termsPt || "Nenhum termo de responsabilidade configurado para este manual."}
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100 flex items-center gap-4">
                    <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-600">
                      <Check className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-black text-emerald-600 uppercase tracking-tight">Termos Aceitos</p>
                      <p className="text-xs text-slate-400 font-bold">Aceito em 24/03/2026 às 13:28</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Floating Exit Button */}
        <button 
          onClick={() => setView('list')}
          className="fixed bottom-8 right-8 bg-slate-900 text-white p-4 rounded-2xl shadow-2xl hover:bg-emerald-600 transition-all duration-300 group z-[110]"
        >
          <div className="flex items-center gap-3">
            <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 font-bold text-sm whitespace-nowrap">
              Sair do Manual
            </span>
          </div>
        </button>
      </div>
    );
  };

  const thiagoInfo = {
    name: 'Thiago Grisorio',
    email: 'thiagogrisorio@gmail.com'
  };

  const renderSuccess = () => (
    <div className="h-full flex flex-col items-center justify-center p-8 space-y-8">
      <h1 className="text-3xl font-bold text-slate-900">
        {manualName || <span className="text-slate-400">Novo modelo de manual <span className="text-red-500">*</span></span>}
      </h1>
      
      <div className="w-32 h-32 rounded-full border-4 border-emerald-500 flex items-center justify-center">
        <CheckCircle2 className="w-16 h-16 text-emerald-500" />
      </div>

      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">Modelo de manual criado com sucesso :)</h2>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <button 
          onClick={() => setView('manual_view')}
          className="bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-bold transition-colors"
        >
          Visualizar como Expositor
        </button>
        <button 
          onClick={() => {
            setManualName('');
            setEditingManualIndex(null);
            setView('checklist');
          }}
          className="bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-lg font-bold transition-colors"
        >
          Criar Novo Manual
        </button>
        <button 
          onClick={() => {
            setManualName('');
            setView('list');
          }}
          className="bg-slate-700 hover:bg-slate-800 text-white py-3 rounded-lg font-bold transition-colors"
        >
          Ir para Manuais
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-full">
      {view === 'list' && renderList()}
      {view === 'checklist' && renderChecklist()}
      {view === 'basic_config' && renderBasicConfig()}
      {view === 'themes_images' && renderThemesImages()}
      {view === 'texts' && renderTexts()}
      {view === 'edit_text' && renderEditText()}
      {view === 'create' && renderCreate()}
      {view === 'config' && renderConfig()}
      {view === 'editForm' && renderEditForm()}
      {view === 'success' && renderSuccess()}
      {view === 'manual_view' && renderManualView()}
    </div>
  );
};
