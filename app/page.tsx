"use client";

import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";

type IconName =
  | "home"
  | "shield"
  | "building"
  | "calendar"
  | "book"
  | "journal"
  | "users"
  | "pie"
  | "wallet"
  | "edit"
  | "cash"
  | "link"
  | "bank"
  | "lock"
  | "chart"
  | "file"
  | "message"
  | "asset"
  | "target"
  | "settings"
  | "plus"
  | "upload"
  | "trash"
  | "menu"
  | "bell"
  | "search"
  | "check"
  | "close"
  | "database"
  | "layers"
  | "save"
  | "filter"
  | "refresh"
  | "arrow";

type NavItem = {
  id: ModuleId;
  label: string;
  group: string;
  icon: IconName;
  badge?: string;
  standalone?: boolean;
};

type ModuleId =
  | "dashboard"
  | "access"
  | "companies"
  | "exercises"
  | "pcg"
  | "journals"
  | "tiers"
  | "analytics"
  | "budget"
  | "entries"
  | "cashbox"
  | "matching"
  | "reconciliation"
  | "closing"
  | "assets"
  | "reports"
  | "chat";

type Toast = {
  id: number;
  tone: "success" | "info" | "warning";
  message: string;
};

type ModalMode = "create" | "edit";

type ModalState = {
  title: string;
  context: ModuleId;
  mode: ModalMode;
  row?: Record<string, unknown>;
};

type DetailState = {
  title: string;
  description: string;
  rows: EntryLine[];
};

type SelectionMeta = {
  label: string;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
};

type ChatThread = {
  id: string;
  kind: "channel" | "direct";
  name: string;
  subtitle: string;
  members: string[];
  unread: number;
  lastActivity: string;
  createdAt: string;
  createdBy: string;
};

type ChatMessage = {
  id: string;
  threadId: string;
  author: string;
  body: string;
  date: string;
  time: string;
};

type ChatUser = {
  id: string;
  name: string;
  role: string;
  presence: "En ligne" | "Occupe" | "Hors ligne";
  initials: string;
};

type SessionUser = {
  name: string;
  role: "Administrateur" | "Simple utilisateur";
  email: string;
  initials: string;
};

type TableColumn<T> = {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  render: (row: T) => ReactNode;
};

type Account = {
  id: string;
  number: string;
  label: string;
  root: string;
  budget: string;
  tiersRequired: boolean;
  debit: number;
  credit: number;
};

type Journal = {
  id: string;
  code: string;
  label: string;
  type: string;
  linkedAccount: string;
  status: "Actif" | "Controle";
};

type ThirdParty = {
  id: string;
  code: string;
  label: string;
  category: string;
  collective: string;
  address: string;
  region: string;
  country: string;
  phone: string;
  nif: string;
  stat: string;
  rcs: string;
  debit: number;
  credit: number;
};

type AnalyticPlan = {
  id: string;
  code: string;
  label: string;
};

type BudgetLine = {
  id: string;
  account: string;
  label: string;
  annual: number;
  realized: number;
  owner: string;
};

type EntryLine = {
  id: string;
  date: string;
  inputDate?: string;
  journal: string;
  piece: string;
  invoice?: string;
  reference?: string;
  account: string;
  thirdParty: string;
  label: string;
  currency?: string;
  rate?: number;
  currencyDebit?: number;
  currencyCredit?: number;
  debit: number;
  credit: number;
  analytic: string;
};

type AssetLine = {
  id: string;
  code: string;
  label: string;
  type: string;
  supplier?: string;
  value: number;
  acquisitionDate: string;
  quantity?: number;
  assignment?: string;
  account?: string;
  amortizationYears?: number;
  calcType?: string;
  amortization: number;
  status: string;
};

const companies = [
  { id: "softwell", label: "SOFTWELL SA", database: "softcompta_softwell" },
  { id: "tomate", label: "Equipe TOMATE", database: "softcompta_tomate" },
  { id: "demo", label: "Demo Multi-base", database: "softcompta_demo" },
];

const exercises = [
  { id: "2026", label: "Exercice 2026", range: "01/01/2026 - 31/12/2026" },
  { id: "2025", label: "Exercice 2025", range: "01/01/2025 - 31/12/2025" },
  { id: "2024", label: "Exercice 2024", range: "01/07/2024 - 30/06/2025" },
];

const navItems: NavItem[] = [
  { id: "dashboard", label: "Tableau de bord", group: "Pilotage", icon: "home" },
  { id: "access", label: "Acces utilisateurs", group: "Administration", icon: "shield" },
  { id: "companies", label: "Multi-societes", group: "Administration", icon: "building" },
  { id: "exercises", label: "Exercices", group: "Administration", icon: "calendar" },
  { id: "pcg", label: "Plan comptable", group: "Configurations", icon: "book" },
  { id: "journals", label: "Codes journaux", group: "Configurations", icon: "journal" },
  { id: "tiers", label: "Comptes tiers", group: "Configurations", icon: "users" },
  { id: "analytics", label: "Comptes analytiques", group: "Configurations", icon: "pie" },
  { id: "budget", label: "Budget", group: "Modules standalone", icon: "target", badge: "POC", standalone: true },
  { id: "assets", label: "Immobilisations", group: "Modules standalone", icon: "asset", badge: "POC", standalone: true },
  { id: "entries", label: "Saisie ecritures", group: "Traitements", icon: "edit" },
  { id: "cashbox", label: "Petite caisse", group: "Traitements", icon: "cash" },
  { id: "matching", label: "Lettrage", group: "Traitements", icon: "link" },
  { id: "reconciliation", label: "Rapprochement bancaire", group: "Traitements", icon: "bank" },
  { id: "closing", label: "Cloture", group: "Traitements", icon: "lock" },
  { id: "reports", label: "Etats financiers", group: "Etats", icon: "file" },
  { id: "chat", label: "Tchat", group: "Collaboration", icon: "message" },
];

const accounts: Account[] = [
  { id: "a1", number: "101000", label: "Capital social", root: "10", budget: "-", tiersRequired: false, debit: 0, credit: 280000000 },
  { id: "a2", number: "218300", label: "Materiel informatique", root: "21", budget: "IMMO-IT", tiersRequired: true, debit: 18600000, credit: 0 },
  { id: "a3", number: "401100", label: "Fournisseurs locaux", root: "40", budget: "ACH-GEN", tiersRequired: true, debit: 42000000, credit: 56600000 },
  { id: "a4", number: "411100", label: "Clients locaux", root: "41", budget: "VTE-SRV", tiersRequired: true, debit: 96200000, credit: 71500000 },
  { id: "a5", number: "512100", label: "Banque BNI", root: "51", budget: "-", tiersRequired: false, debit: 221900000, credit: 178450000 },
  { id: "a6", number: "606300", label: "Fournitures et petit equipement", root: "60", budget: "ADM-OPS", tiersRequired: false, debit: 12400000, credit: 0 },
  { id: "a7", number: "706100", label: "Prestations de services", root: "70", budget: "VTE-SRV", tiersRequired: false, debit: 0, credit: 184700000 },
];

const journals: Journal[] = [
  { id: "j1", code: "BQ1", label: "Banque principale BNI", type: "Tresorerie", linkedAccount: "512100", status: "Actif" },
  { id: "j2", code: "CAI", label: "Caisse siege", type: "Tresorerie", linkedAccount: "571000", status: "Actif" },
  { id: "j3", code: "ACH", label: "Achats locaux", type: "Achat", linkedAccount: "-", status: "Actif" },
  { id: "j4", code: "VTE", label: "Ventes et prestations", type: "Vente", linkedAccount: "-", status: "Actif" },
  { id: "j5", code: "OD", label: "Operations diverses", type: "Generale", linkedAccount: "-", status: "Controle" },
];

const thirdParties: ThirdParty[] = [
  { id: "t1", code: "CLI-001", label: "Client Alpha", category: "Client", collective: "411100", address: "Lot IVG 42", region: "Analamanga", country: "Madagascar", phone: "+261 34 00 111 22", nif: "4001022335", stat: "62011 11 2021 0 00001", rcs: "2021B001", debit: 38200000, credit: 21100000 },
  { id: "t2", code: "FRS-014", label: "Fournisseur Beta", category: "Fournisseur", collective: "401100", address: "Zone Galaxy", region: "Analamanga", country: "Madagascar", phone: "+261 32 44 800 10", nif: "5002049001", stat: "46900 11 2020 0 00012", rcs: "2020B014", debit: 16400000, credit: 24200000 },
  { id: "t3", code: "SAL-008", label: "Rado Rakoto", category: "Salarie", collective: "421000", address: "Antsirabe centre", region: "Vakinankaratra", country: "Madagascar", phone: "+261 33 91 322 17", nif: "-", stat: "-", rcs: "-", debit: 3200000, credit: 3200000 },
  { id: "t4", code: "CLI-010", label: "ONG Horizon", category: "Client", collective: "411100", address: "Ambatobe", region: "Analamanga", country: "Madagascar", phone: "+261 38 55 777 01", nif: "3003044552", stat: "94999 11 2019 0 00007", rcs: "2019B010", debit: 17800000, credit: 4900000 },
];

const analyticPlans: AnalyticPlan[] = [
  { id: "ap1", code: "PROJ", label: "Projets" },
  { id: "ap2", code: "DEPT", label: "Departements" },
  { id: "ap3", code: "BAIL", label: "Bailleurs" },
];

const analyticAccounts = [
  { id: "an1", number: "PRJ-EDU", label: "Programme Education", plan: "Projets", debit: 26400000, credit: 9700000 },
  { id: "an2", number: "PRJ-SANTE", label: "Programme Sante", plan: "Projets", debit: 31800000, credit: 12400000 },
  { id: "an3", number: "DEP-ADM", label: "Administration generale", plan: "Departements", debit: 14600000, credit: 1300000 },
  { id: "an4", number: "DEP-FIN", label: "Finance et controle", plan: "Departements", debit: 9200000, credit: 0 },
];

const budgetLines: BudgetLine[] = [
  { id: "b1", account: "ADM-OPS", label: "Charges administratives", annual: 52000000, realized: 31400000, owner: "Direction administrative" },
  { id: "b2", account: "ACH-GEN", label: "Achats generaux", annual: 78000000, realized: 58500000, owner: "Achats" },
  { id: "b3", account: "VTE-SRV", label: "Chiffre d'affaires services", annual: 230000000, realized: 184700000, owner: "Commercial" },
  { id: "b4", account: "IMMO-IT", label: "Investissements IT", annual: 36000000, realized: 18600000, owner: "DSI" },
];

const entryLines: EntryLine[] = [
  { id: "e1", date: "04/04/2026", journal: "ACH", piece: "ACH-2604-001", account: "606300", thirdParty: "FRS-014", label: "Fournitures bureau", debit: 2800000, credit: 0, analytic: "DEP-ADM" },
  { id: "e2", date: "04/04/2026", journal: "ACH", piece: "ACH-2604-001", account: "401100", thirdParty: "FRS-014", label: "Facture fournisseur Beta", debit: 0, credit: 2800000, analytic: "DEP-ADM" },
  { id: "e3", date: "09/04/2026", journal: "VTE", piece: "VTE-2604-014", account: "411100", thirdParty: "CLI-001", label: "Prestation avril", debit: 16400000, credit: 0, analytic: "PRJ-EDU" },
  { id: "e4", date: "09/04/2026", journal: "VTE", piece: "VTE-2604-014", account: "706100", thirdParty: "CLI-001", label: "Produit prestation", debit: 0, credit: 16400000, analytic: "PRJ-EDU" },
  { id: "e5", date: "14/04/2026", journal: "BQ1", piece: "BQ-2604-022", account: "512100", thirdParty: "CLI-001", label: "Reglement client Alpha", debit: 16400000, credit: 0, analytic: "-" },
  { id: "e6", date: "14/04/2026", journal: "BQ1", piece: "BQ-2604-022", account: "411100", thirdParty: "CLI-001", label: "Lettrage facture avril", debit: 0, credit: 16400000, analytic: "PRJ-EDU" },
];

const cashMovements = [
  { id: "c1", time: "08:12", label: "Fond de caisse", type: "Fond", amount: 650000 },
  { id: "c2", time: "10:40", label: "Achat timbres fiscaux", type: "Decaissement", amount: -45000 },
  { id: "c3", time: "13:20", label: "Remboursement avance mission", type: "Encaissement", amount: 120000 },
  { id: "c4", time: "15:35", label: "Taxi livraison documents", type: "Decaissement", amount: -30000 },
];

const assets: AssetLine[] = [
  { id: "im1", code: "IMMO-IT-026", label: "Serveur applicatif Dell", type: "Materiel informatique", supplier: "FRS-014", value: 14200000, acquisitionDate: "18/02/2026", quantity: 1, assignment: "DSI", account: "218300", amortizationYears: 4, calcType: "Mensuel", amortization: 18, status: "En cours" },
  { id: "im2", code: "IMMO-MOB-011", label: "Mobilier open-space", type: "Mobilier", supplier: "FRS-014", value: 6800000, acquisitionDate: "02/03/2026", quantity: 12, assignment: "DEP-ADM", account: "218400", amortizationYears: 5, calcType: "Annuel", amortization: 12, status: "En cours" },
  { id: "im3", code: "IMMO-AUTO-004", label: "Vehicule utilitaire", type: "Materiel roulant", supplier: "FRS-014", value: 56000000, acquisitionDate: "11/01/2025", quantity: 1, assignment: "Logistique", account: "218200", amortizationYears: 5, calcType: "Mensuel", amortization: 44, status: "En service" },
];

const reportRows = [
  { id: "r1", account: "101000", label: "Capital social", debit: 0, credit: 280000000, soldeDebit: 0, soldeCredit: 280000000 },
  { id: "r2", account: "401100", label: "Fournisseurs locaux", debit: 42000000, credit: 56600000, soldeDebit: 0, soldeCredit: 14600000 },
  { id: "r3", account: "411100", label: "Clients locaux", debit: 96200000, credit: 71500000, soldeDebit: 24700000, soldeCredit: 0 },
  { id: "r4", account: "512100", label: "Banque BNI", debit: 221900000, credit: 178450000, soldeDebit: 43450000, soldeCredit: 0 },
];

const accessRows = [
  { id: "u1", user: "Admin SoftCOMPTA", role: "Administrateur", create: true, read: true, update: true, remove: true, locked: false },
  { id: "u2", user: "Comptable general", role: "Utilisateur", create: true, read: true, update: true, remove: false, locked: false },
  { id: "u3", user: "Auditeur externe", role: "Consultation", create: false, read: true, update: false, remove: false, locked: true },
];

const chatDirectory: ChatUser[] = [
  { id: "u-admin", name: "Admin", role: "Administrateur", presence: "En ligne", initials: "AD" },
  { id: "u-rado", name: "Rado", role: "Comptable general", presence: "En ligne", initials: "RA" },
  { id: "u-noro", name: "Noro", role: "Tresorerie", presence: "Occupe", initials: "NO" },
  { id: "u-audit", name: "Auditeur externe", role: "Lecture et controle", presence: "Hors ligne", initials: "AE" },
];

const initialChatThreads: ChatThread[] = [
  {
    id: "channel-finance",
    kind: "channel",
    name: "Finance & cloture",
    subtitle: "Canal equipe finance",
    members: ["Admin", "Rado", "Noro", "Auditeur externe", "Vous"],
    unread: 2,
    lastActivity: "09:30",
    createdAt: "26/03/2026",
    createdBy: "Admin",
  },
  {
    id: "channel-rapprochement",
    kind: "channel",
    name: "Rapprochement bancaire",
    subtitle: "Suivi banque et releves",
    members: ["Admin", "Noro", "Vous"],
    unread: 0,
    lastActivity: "Hier",
    createdAt: "28/03/2026",
    createdBy: "Noro",
  },
  {
    id: "direct-rado",
    kind: "direct",
    name: "Rado",
    subtitle: "Comptable general",
    members: ["Rado", "Vous"],
    unread: 1,
    lastActivity: "09:24",
    createdAt: "02/04/2026",
    createdBy: "Vous",
  },
  {
    id: "direct-admin",
    kind: "direct",
    name: "Admin",
    subtitle: "Administrateur",
    members: ["Admin", "Vous"],
    unread: 0,
    lastActivity: "Lun.",
    createdAt: "26/03/2026",
    createdBy: "Admin",
  },
];

const initialMessages: ChatMessage[] = [
  {
    id: "m1",
    threadId: "channel-finance",
    author: "Admin",
    body: "Balance d'avril prete pour controle. Merci de verifier les comptes 401 et 411.",
    date: "05/05/2026",
    time: "09:18",
  },
  {
    id: "m2",
    threadId: "direct-rado",
    author: "Rado",
    body: "J'ai importe les tiers fournisseurs. Tu peux controler les doublons NIF ?",
    date: "05/05/2026",
    time: "09:24",
  },
  {
    id: "m3",
    threadId: "channel-finance",
    author: "Vous",
    body: "Merci, je valide les journaux apres rapprochement et je notifie le canal ici.",
    date: "05/05/2026",
    time: "09:30",
  },
  {
    id: "m4",
    threadId: "channel-rapprochement",
    author: "Noro",
    body: "Le releve BNI du 30/04 est integre. Il reste trois lignes non pointees.",
    date: "04/05/2026",
    time: "16:42",
  },
  {
    id: "m5",
    threadId: "direct-admin",
    author: "Admin",
    body: "Pense a revoir les droits du profil Simple utilisateur avant la demo.",
    date: "04/05/2026",
    time: "11:05",
  },
];

const moduleTitles: Record<ModuleId, string> = {
  dashboard: "Tableau de bord comptable",
  access: "Gestion des acces",
  companies: "Gestion multi-societes",
  exercises: "Exercices comptables",
  pcg: "Plan comptable personnalise",
  journals: "Codes journaux",
  tiers: "Comptes auxiliaires",
  analytics: "Comptes analytiques",
  budget: "Module Budget",
  entries: "Saisie des ecritures",
  cashbox: "Petite caisse",
  matching: "Lettrage",
  reconciliation: "Rapprochement bancaire",
  closing: "Cloture et ouverture",
  assets: "Module Immobilisations",
  reports: "Etats comptables et financiers",
  chat: "Tchat utilisateurs",
};

function Icon({ name, size = 18, className = "" }: { name: IconName; size?: number; className?: string }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": true,
  };

  const paths: Record<IconName, ReactNode> = {
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10" /><path d="M9 20v-6h6v6" /></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" /><path d="m9 12 2 2 4-5" /></>,
    building: <><path d="M4 21V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16" /><path d="M9 21v-5h3v5" /><path d="M8 7h1" /><path d="M12 7h1" /><path d="M8 11h1" /><path d="M12 11h1" /><path d="M3 21h18" /></>,
    calendar: <><path d="M8 2v4" /><path d="M16 2v4" /><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M3 10h18" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5Z" /></>,
    journal: <><path d="M4 4h16v16H4z" /><path d="M8 4v16" /><path d="M12 8h4" /><path d="M12 12h4" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
    pie: <><path d="M21.21 15.89A10 10 0 1 1 8.11 2.79" /><path d="M22 12A10 10 0 0 0 12 2v10Z" /></>,
    wallet: <><path d="M20 7V6a2 2 0 0 0-2-2H5a3 3 0 0 0 0 6h15v10H5a3 3 0 0 1-3-3V7" /><path d="M16 14h.01" /></>,
    edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></>,
    cash: <><rect x="2" y="6" width="20" height="12" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M6 12h.01" /><path d="M18 12h.01" /></>,
    link: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>,
    bank: <><path d="m3 10 9-7 9 7" /><path d="M5 10h14" /><path d="M6 10v8" /><path d="M10 10v8" /><path d="M14 10v8" /><path d="M18 10v8" /><path d="M4 18h16" /><path d="M3 21h18" /></>,
    lock: <><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>,
    chart: <><path d="M3 3v18h18" /><path d="M7 15v2" /><path d="M12 11v6" /><path d="M17 7v10" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6" /><path d="M8 13h8" /><path d="M8 17h5" /></>,
    message: <><path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" /></>,
    asset: <><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></>,
    target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" /></>,
    settings: <><path d="M12.22 2h-.44l-1.05 2.49a8 8 0 0 0-1.76.73L6.42 4.2l-.31.31-1.6 2.77 1.52 2.02a8 8 0 0 0 0 1.4L4.51 12.72l1.6 2.77.31.31 2.55-1.02c.55.32 1.14.56 1.76.73L11.78 18h.44l1.05-2.49a8 8 0 0 0 1.76-.73l2.55 1.02.31-.31 1.6-2.77-1.52-2.02a8 8 0 0 0 0-1.4l1.52-2.02-1.6-2.77-.31-.31-2.55 1.02a8 8 0 0 0-1.76-.73Z" /><circle cx="12" cy="10" r="3" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    upload: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5" /><path d="M12 3v12" /></>,
    trash: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 15H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></>,
    menu: <><path d="M4 6h16" /><path d="M4 12h16" /><path d="M4 18h16" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></>,
    search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></>,
    check: <><path d="m20 6-11 11-5-5" /></>,
    close: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5" /><path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" /></>,
    layers: <><path d="m12 2 9 5-9 5-9-5Z" /><path d="m3 12 9 5 9-5" /><path d="m3 17 9 5 9-5" /></>,
    save: <><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z" /><path d="M17 21v-8H7v8" /><path d="M7 3v5h8" /></>,
    filter: <><path d="M22 3H2l8 9v7l4 2v-9Z" /></>,
    refresh: <><path d="M21 12a9 9 0 0 1-15.5 6.2" /><path d="M3 12A9 9 0 0 1 18.5 5.8" /><path d="M7 18H3v4" /><path d="M17 6h4V2" /></>,
    arrow: <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
  };

  return <svg {...props}>{paths[name]}</svg>;
}

function money(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "MGA",
    maximumFractionDigits: 0,
  }).format(value);
}

function compact(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function cx(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}

function initialsFromName(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function useMockState<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(key);
      if (saved) {
        setValue(JSON.parse(saved) as T);
      }
    } catch {
      setValue(initialValue);
    }
  }, [initialValue, key]);

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Local persistence is a convenience for the mock; the app remains usable without it.
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export default function SoftComptaMockup() {
  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loggedUser, setLoggedUser] = useState<SessionUser>({
    name: "Admin Maminirina",
    role: "Administrateur",
    email: "admin@softcompta.mg",
    initials: "AM",
  });
  const [loginEmail, setLoginEmail] = useState("admin@softcompta.mg");
  const [loginPassword, setLoginPassword] = useState("admin");
  const [rememberLogin, setRememberLogin] = useState(true);
  const [loginError, setLoginError] = useState("");
  const [companyRows, setCompanyRows] = useMockState("softcompta-companies", companies);
  const [exerciseRows, setExerciseRows] = useMockState("softcompta-exercises", exercises);
  const [accessData, setAccessData] = useMockState("softcompta-access", accessRows);
  const [accountRows, setAccountRows] = useMockState("softcompta-accounts", accounts);
  const [journalRows, setJournalRows] = useMockState("softcompta-journals", journals);
  const [thirdPartyRows, setThirdPartyRows] = useMockState("softcompta-third-parties", thirdParties);
  const [analyticPlanRows, setAnalyticPlanRows] = useMockState("softcompta-analytic-plans", analyticPlans);
  const [analyticRows, setAnalyticRows] = useMockState("softcompta-analytics", analyticAccounts);
  const [budgetRows, setBudgetRows] = useMockState("softcompta-budgets", budgetLines);
  const [entryRows, setEntryRows] = useMockState("softcompta-entries", entryLines);
  const [cashRows, setCashRows] = useMockState("softcompta-cashbox", cashMovements);
  const [assetRows, setAssetRows] = useMockState("softcompta-assets", assets);
  const [chatThreads, setChatThreads] = useMockState("softcompta-chat-v2-threads", initialChatThreads);
  const [messages, setMessages] = useMockState("softcompta-chat-v2-messages", initialMessages);
  const [selectedCompany, setSelectedCompany] = useState(companies[0].id);
  const [selectedExercise, setSelectedExercise] = useState(exercises[0].id);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<ModalState | null>(null);
  const [detail, setDetail] = useState<DetailState | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [selectedMatching, setSelectedMatching] = useState<string[]>(["e3", "e6"]);
  const [reconciled, setReconciled] = useState<string[]>(["e5"]);
  const [activeReport, setActiveReport] = useState("Balance");
  const [chatDraft, setChatDraft] = useState("");
  const [activeChatThread, setActiveChatThread] = useState(initialChatThreads[0].id);
  const [chatSearch, setChatSearch] = useState("");
  const [newChannelName, setNewChannelName] = useState("");
  const [selectionMeta, setSelectionMeta] = useState<SelectionMeta>({
    label: "Tableau de bord comptable",
    createdAt: "26/03/2026",
    createdBy: "Maminirina",
    updatedAt: "05/05/2026",
    updatedBy: "Admin",
  });
  const [entryDraft, setEntryDraft] = useState({
    mode: "mois-journal",
    month: "Mai 2026",
    journal: "ACH",
    date: "05/05/2026",
    inputDate: "05/05/2026",
    invoice: "FAC-2026-001",
    reference: "POC-2605-001",
    account: "606300",
    thirdParty: "FRS-014",
    label: "Ecriture de demonstration",
    currency: "MGA",
    rate: "1",
    currencyDebit: "1200000",
    currencyCredit: "1200000",
    debit: "1200000",
    credit: "1200000",
    analytic: "DEP-ADM",
  });
  const [cashDraft, setCashDraft] = useState({
    label: "Depense de mission",
    type: "Decaissement",
    amount: "75000",
  });

  const selectedCompanyInfo = companyRows.find((company) => company.id === selectedCompany) ?? companyRows[0] ?? companies[0];
  const selectedExerciseInfo = exerciseRows.find((exercise) => exercise.id === selectedExercise) ?? exerciseRows[0] ?? exercises[0];
  const groupedNav = useMemo(() => {
    return navItems.reduce<Record<string, NavItem[]>>((acc, item) => {
      acc[item.group] = acc[item.group] ? [...acc[item.group], item] : [item];
      return acc;
    }, {});
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("softcompta-session");
      if (saved) {
        const session = JSON.parse(saved) as SessionUser;
        setLoggedUser(session);
        setLoginEmail(session.email);
        setIsAuthenticated(true);
      }
    } catch {
      window.localStorage.removeItem("softcompta-session");
    }
  }, []);

  function pushToast(message: string, tone: Toast["tone"] = "success") {
    const id = Date.now();
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 3600);
  }

  function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = loginEmail.trim().toLowerCase();
    const password = loginPassword.trim();
    if (!email || !password) {
      setLoginError("Veuillez renseigner l'adresse email et le mot de passe.");
      return;
    }
    const isAdmin = email.includes("admin") && password === "admin";
    const isUser = (email.includes("user") || email.includes("comptable")) && password === "user";
    if (!isAdmin && !isUser) {
      setLoginError("Identifiants demo invalides. Essayez admin@softcompta.mg / admin ou user@softcompta.mg / user.");
      return;
    }
    const session: SessionUser = isAdmin
      ? { name: "Admin Maminirina", role: "Administrateur", email, initials: "AM" }
      : { name: "Utilisateur Demo", role: "Simple utilisateur", email, initials: "UD" };
    setLoggedUser(session);
    setIsAuthenticated(true);
    setLoginError("");
    if (rememberLogin) {
      window.localStorage.setItem("softcompta-session", JSON.stringify(session));
    } else {
      window.localStorage.removeItem("softcompta-session");
    }
    pushToast(`Bienvenue ${session.name}.`, "success");
  }

  function fillDemoLogin(role: SessionUser["role"]) {
    if (role === "Administrateur") {
      setLoginEmail("admin@softcompta.mg");
      setLoginPassword("admin");
    } else {
      setLoginEmail("user@softcompta.mg");
      setLoginPassword("user");
    }
    setLoginError("");
  }

  function handleLogout() {
    window.localStorage.removeItem("softcompta-session");
    setIsAuthenticated(false);
    setLoginPassword("");
    setLoginError("");
  }

  function openCreateModal(context: ModuleId) {
    setModal({ title: `Nouvelle fiche - ${moduleTitles[context]}`, context, mode: "create" });
  }

  function openEditModal<T extends { id: string }>(context: ModuleId, row: T) {
    setSelectionMeta(metaForRow(context, row));
    setModal({ title: `Modifier - ${moduleTitles[context]}`, context, mode: "edit", row: row as Record<string, unknown> });
  }

  function handleMockSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!modal) return;
    const formData = new FormData(event.currentTarget);
    saveRecord(modal.context, formData);
    setModal(null);
  }

  function handleNavClick(id: ModuleId) {
    setActiveModule(id);
    setSearch("");
    setMobileSidebarOpen(false);
    setSelectionMeta({
      label: moduleTitles[id],
      createdAt: "26/03/2026",
      createdBy: "Maminirina",
      updatedAt: "05/05/2026",
      updatedBy: "Admin",
    });
  }

  function formText(formData: FormData, key: string, fallback = "") {
    return String(formData.get(key) ?? fallback).trim();
  }

  function formNumber(formData: FormData, key: string, fallback = 0) {
    const raw = String(formData.get(key) ?? "").replace(/\s/g, "");
    const value = Number(raw);
    return Number.isFinite(value) ? value : fallback;
  }

  function formBool(formData: FormData, key: string) {
    return formData.get(key) === "on";
  }

  function recordId(prefix: string) {
    return `${prefix}-${Date.now().toString(36)}`;
  }

  function upsert<T extends { id: string }>(rows: T[], row: T) {
    return modal?.mode === "edit" ? rows.map((item) => (item.id === row.id ? row : item)) : [row, ...rows];
  }

  function metaForRow<T extends { id: string }>(context: ModuleId, row: T): SelectionMeta {
    const value = row as Record<string, unknown>;
    const label =
      String(value.label ?? value.user ?? value.code ?? value.number ?? value.account ?? value.piece ?? moduleTitles[context]);
    return {
      label,
      createdAt: "26/03/2026",
      createdBy: "Maminirina",
      updatedAt: new Date().toLocaleDateString("fr-FR"),
      updatedBy: "Admin Maminirina",
    };
  }

  function saveRecord(context: ModuleId, formData: FormData) {
    const existing = modal?.row;
    const id = String(existing?.id ?? recordId(context));

    if (context === "access") {
      const row = {
        id,
        user: formText(formData, "user", "Nouvel utilisateur"),
        role: formText(formData, "role", "Simple utilisateur"),
        create: formBool(formData, "create"),
        read: formBool(formData, "read"),
        update: formBool(formData, "update"),
        remove: formBool(formData, "remove"),
        locked: formBool(formData, "locked"),
      };
      setAccessData((current) => upsert(current, row));
      setSelectionMeta(metaForRow(context, row));
    }

    if (context === "companies") {
      const row = {
        id,
        label: formText(formData, "label", "Nouvelle societe"),
        database: formText(formData, "database", `softcompta_${Date.now().toString(36)}`),
      };
      setCompanyRows((current) => upsert(current, row));
      setSelectedCompany(row.id);
      setSelectionMeta(metaForRow(context, row));
    }

    if (context === "exercises") {
      if (modal?.mode === "create" && exerciseRows.length >= 10) {
        pushToast("Maximum de 10 exercices atteint.", "warning");
        return;
      }
      const start = formText(formData, "start", "01/01/2026");
      const end = formText(formData, "end", "31/12/2026");
      const row = {
        id,
        label: formText(formData, "label", "Exercice"),
        range: `${start} - ${end}`,
      };
      setExerciseRows((current) => upsert(current, row));
      setSelectedExercise(row.id);
      setSelectionMeta(metaForRow(context, row));
    }

    if (context === "pcg") {
      const row: Account = {
        id,
        number: formText(formData, "number", "000000"),
        label: formText(formData, "label", "Compte"),
        root: formText(formData, "root", "0"),
        budget: formText(formData, "budget", "-"),
        tiersRequired: formBool(formData, "tiersRequired"),
        debit: formNumber(formData, "debit", 0),
        credit: formNumber(formData, "credit", 0),
      };
      setAccountRows((current) => upsert(current, row));
      setSelectionMeta(metaForRow(context, row));
    }

    if (context === "journals") {
      const row: Journal = {
        id,
        code: formText(formData, "code", "OD"),
        label: formText(formData, "label", "Journal"),
        type: formText(formData, "type", "Generale"),
        linkedAccount: formText(formData, "linkedAccount", "-"),
        status: formText(formData, "status", "Actif") as Journal["status"],
      };
      setJournalRows((current) => upsert(current, row));
      setSelectionMeta(metaForRow(context, row));
    }

    if (context === "tiers") {
      const row: ThirdParty = {
        id,
        code: formText(formData, "code", "T-000"),
        label: formText(formData, "label", "Tiers"),
        category: formText(formData, "category", "Client"),
        collective: formText(formData, "collective", "411100"),
        address: formText(formData, "address", ""),
        region: formText(formData, "region", ""),
        country: formText(formData, "country", "Madagascar"),
        phone: formText(formData, "phone", ""),
        nif: formText(formData, "nif", "-"),
        stat: formText(formData, "stat", "-"),
        rcs: formText(formData, "rcs", "-"),
        debit: formNumber(formData, "debit", 0),
        credit: formNumber(formData, "credit", 0),
      };
      setThirdPartyRows((current) => upsert(current, row));
      setSelectionMeta(metaForRow(context, row));
    }

    if (context === "analytics") {
      const row = {
        id,
        number: formText(formData, "number", "ANA-000"),
        label: formText(formData, "label", "Compte analytique"),
        plan: formText(formData, "plan", "Projets"),
        debit: formNumber(formData, "debit", 0),
        credit: formNumber(formData, "credit", 0),
      };
      setAnalyticRows((current) => upsert(current, row));
      setSelectionMeta(metaForRow(context, row));
    }

    if (context === "budget") {
      const row: BudgetLine = {
        id,
        account: formText(formData, "account", "BUD-000"),
        label: formText(formData, "label", "Ligne budgetaire"),
        annual: formNumber(formData, "annual", 0),
        realized: formNumber(formData, "realized", 0),
        owner: formText(formData, "owner", "Finance"),
      };
      setBudgetRows((current) => upsert(current, row));
      setSelectionMeta(metaForRow(context, row));
    }

    if (context === "assets") {
      const row: AssetLine = {
        id,
        code: formText(formData, "code", "IMMO-000"),
        label: formText(formData, "label", "Immobilisation"),
        type: formText(formData, "type", "Materiel"),
        supplier: formText(formData, "supplier", "FRS-014"),
        value: formNumber(formData, "value", 0),
        acquisitionDate: formText(formData, "acquisitionDate", "05/05/2026"),
        quantity: formNumber(formData, "quantity", 1),
        assignment: formText(formData, "assignment", "DEP-ADM"),
        account: formText(formData, "account", "218300"),
        amortizationYears: formNumber(formData, "amortizationYears", 4),
        calcType: formText(formData, "calcType", "Mensuel"),
        amortization: formNumber(formData, "amortization", 0),
        status: formText(formData, "status", "En service"),
      };
      setAssetRows((current) => upsert(current, row));
      setSelectionMeta(metaForRow(context, row));
    }

    if (context === "entries") {
      const row: EntryLine = {
        id,
        date: formText(formData, "date", "05/05/2026"),
        inputDate: formText(formData, "inputDate", "05/05/2026"),
        journal: formText(formData, "journal", "OD"),
        piece: formText(formData, "piece", "OD-NEW"),
        invoice: formText(formData, "invoice", ""),
        reference: formText(formData, "reference", formText(formData, "piece", "OD-NEW")),
        account: formText(formData, "account", "606300"),
        thirdParty: formText(formData, "thirdParty", "-"),
        label: formText(formData, "label", "Ecriture"),
        currency: formText(formData, "currency", "MGA"),
        rate: formNumber(formData, "rate", 1),
        currencyDebit: formNumber(formData, "currencyDebit", 0),
        currencyCredit: formNumber(formData, "currencyCredit", 0),
        debit: formNumber(formData, "debit", 0),
        credit: formNumber(formData, "credit", 0),
        analytic: formText(formData, "analytic", "-"),
      };
      setEntryRows((current) => upsert(current, row));
      setSelectionMeta(metaForRow(context, row));
    }

    if (context === "cashbox") {
      const amount = Math.abs(formNumber(formData, "amount", 0));
      const type = formText(formData, "type", "Decaissement");
      const row = {
        id,
        time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
        label: formText(formData, "label", "Mouvement caisse"),
        type,
        amount: type === "Decaissement" ? -amount : amount,
      };
      setCashRows((current) => upsert(current, row));
      setSelectionMeta(metaForRow(context, { id: row.id, label: row.label }));
    }

    pushToast(`${moduleTitles[context]} : ${modal?.mode === "edit" ? "modification" : "creation"} sauvegardee dans les donnees mock.`);
  }

  function deleteRecord<T extends { id: string }>(context: ModuleId, row: T) {
    const value = row as Record<string, unknown>;
    const id = row.id;
    const label = String(value.label ?? value.user ?? value.code ?? value.number ?? value.account ?? "element");
    const usedByEntries =
      context === "pcg"
        ? entryRows.some((entry) => entry.account === value.number)
        : context === "journals"
          ? entryRows.some((entry) => entry.journal === value.code)
          : context === "tiers"
            ? entryRows.some((entry) => entry.thirdParty === value.code)
            : false;

    if (usedByEntries) {
      pushToast(`${label} est deja utilise dans les ecritures : suppression bloquee.`, "warning");
      return;
    }

    if (context === "access" && value.role === "Administrateur") {
      pushToast("Le profil administrateur principal ne peut pas etre supprime.", "warning");
      return;
    }

    if (context === "companies") setCompanyRows((current) => current.filter((item) => item.id !== id));
    if (context === "exercises") setExerciseRows((current) => current.filter((item) => item.id !== id));
    if (context === "access") setAccessData((current) => current.filter((item) => item.id !== id));
    if (context === "pcg") setAccountRows((current) => current.filter((item) => item.id !== id));
    if (context === "journals") setJournalRows((current) => current.filter((item) => item.id !== id));
    if (context === "tiers") setThirdPartyRows((current) => current.filter((item) => item.id !== id));
    if (context === "analytics") setAnalyticRows((current) => current.filter((item) => item.id !== id));
    if (context === "budget") setBudgetRows((current) => current.filter((item) => item.id !== id));
    if (context === "assets") setAssetRows((current) => current.filter((item) => item.id !== id));
    pushToast(`${label} supprime des donnees mock.`, "success");
  }

  function importMock(context: ModuleId) {
    const importedId = recordId(`import-${context}`);
    if (context === "pcg") {
      setAccountRows((current) => [
        { id: importedId, number: "623400", label: "Frais de mission importes", root: "62", budget: "ADM-OPS", tiersRequired: false, debit: 0, credit: 0 },
        ...current,
      ]);
    }
    if (context === "tiers") {
      setThirdPartyRows((current) => [
        { id: importedId, code: "FRS-EXCEL", label: "Fournisseur importe Excel", category: "Fournisseur", collective: "401100", address: "Import Excel", region: "Analamanga", country: "Madagascar", phone: "+261 34 10 000 01", nif: "9999999999", stat: "00000 11 2026 0 00001", rcs: "2026B999", debit: 0, credit: 0 },
        ...current,
      ]);
    }
    if (context === "budget") {
      setBudgetRows((current) => [
        { id: importedId, account: "PRJ-NEW", label: "Programme importe", annual: 42000000, realized: 0, owner: "Controle budgetaire" },
        ...current,
      ]);
    }
    pushToast("Import Excel simule : une ligne de demonstration a ete ajoutee.", "success");
  }

  function interrogateAccount(title: string, predicate: (line: EntryLine) => boolean) {
    const rows = entryRows.filter(predicate);
    setDetail({
      title,
      description: rows.length ? "Grand livre mock en lecture seule." : "Aucune ligne d'ecriture rattachee dans les donnees mock.",
      rows,
    });
  }

  function rowActions<T extends { id: string }>(context: ModuleId, row: T, extra?: ReactNode) {
    return (
      <div className="row-actions">
        {extra}
        <button className="table-action" onClick={() => openEditModal(context, row)} title="Modifier" type="button">
          <Icon name="edit" />
        </button>
        <button className="table-action danger" onClick={() => deleteRecord(context, row)} title="Supprimer" type="button">
          <Icon name="trash" />
        </button>
      </div>
    );
  }

  function handleChatSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = chatDraft.trim();
    if (!body) return;
    const thread = chatThreads.find((item) => item.id === activeChatThread) ?? chatThreads[0] ?? initialChatThreads[0];
    setMessages((current) => [
      ...current,
      {
        id: `m${Date.now()}`,
        threadId: thread.id,
        author: "Vous",
        body,
        date: new Date().toLocaleDateString("fr-FR"),
        time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setChatThreads((current) =>
      current.map((item) =>
        item.id === thread.id
          ? { ...item, lastActivity: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }), unread: 0 }
          : item,
      ),
    );
    setChatDraft("");
    pushToast(`Message envoye dans ${thread.name}.`, "info");
  }

  function createChatChannel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newChannelName.trim();
    if (!name) {
      pushToast("Renseignez le nom du canal a creer.", "warning");
      return;
    }
    const id = recordId("channel");
    const createdAt = new Date().toLocaleDateString("fr-FR");
    const createdThread: ChatThread = {
      id,
      kind: "channel",
      name,
      subtitle: "Canal cree dans SoftCOMPTA",
      members: ["Admin", "Rado", "Vous"],
      unread: 0,
      lastActivity: "Maintenant",
      createdAt,
      createdBy: "Vous",
    };
    setChatThreads((current) => [createdThread, ...current]);
    setMessages((current) => [
      ...current,
      {
        id: `m${Date.now()}`,
        threadId: id,
        author: "Vous",
        body: `Canal ${name} cree pour centraliser les echanges.`,
        date: createdAt,
        time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
    setActiveChatThread(id);
    setNewChannelName("");
    pushToast(`Canal ${name} cree.`, "success");
  }

  function openDirectConversation(user: ChatUser) {
    const existingThread = chatThreads.find((thread) => thread.kind === "direct" && thread.members.includes(user.name));
    if (existingThread) {
      setActiveChatThread(existingThread.id);
      pushToast(`Conversation avec ${user.name} ouverte.`, "info");
      return;
    }
    const id = recordId("direct");
    const createdThread: ChatThread = {
      id,
      kind: "direct",
      name: user.name,
      subtitle: user.role,
      members: [user.name, "Vous"],
      unread: 0,
      lastActivity: "Nouveau",
      createdAt: new Date().toLocaleDateString("fr-FR"),
      createdBy: "Vous",
    };
    setChatThreads((current) => [createdThread, ...current]);
    setActiveChatThread(id);
    pushToast(`Discussion directe avec ${user.name} prete.`, "success");
  }

  function toggleMatching(id: string) {
    setSelectedMatching((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function toggleReconciled(id: string) {
    setReconciled((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function saveEntryDraft() {
    const debit = Number(entryDraft.debit) || 0;
    const credit = Number(entryDraft.credit) || 0;
    if (debit !== credit || debit <= 0) {
      pushToast("Controle : debit et credit doivent etre equilibres avant validation.", "warning");
      return;
    }
    const baseId = Date.now().toString(36);
    const newRows: EntryLine[] = [
      {
        id: `e-${baseId}-d`,
        date: entryDraft.date,
        inputDate: entryDraft.inputDate,
        journal: entryDraft.journal,
        piece: entryDraft.reference,
        invoice: entryDraft.invoice,
        reference: entryDraft.reference,
        account: entryDraft.account,
        thirdParty: entryDraft.thirdParty,
        label: `${entryDraft.label} - debit`,
        currency: entryDraft.currency,
        rate: Number(entryDraft.rate) || 1,
        currencyDebit: Number(entryDraft.currencyDebit) || debit,
        currencyCredit: 0,
        debit,
        credit: 0,
        analytic: entryDraft.analytic,
      },
      {
        id: `e-${baseId}-c`,
        date: entryDraft.date,
        inputDate: entryDraft.inputDate,
        journal: entryDraft.journal,
        piece: entryDraft.reference,
        invoice: entryDraft.invoice,
        reference: entryDraft.reference,
        account: entryDraft.thirdParty === "-" ? "401100" : "401100",
        thirdParty: entryDraft.thirdParty,
        label: `${entryDraft.label} - contrepartie`,
        currency: entryDraft.currency,
        rate: Number(entryDraft.rate) || 1,
        currencyDebit: 0,
        currencyCredit: Number(entryDraft.currencyCredit) || credit,
        debit: 0,
        credit,
        analytic: entryDraft.analytic,
      },
    ];
    setEntryRows((current) => [...newRows, ...current]);
    setSelectionMeta(metaForRow("entries", newRows[0]));
    pushToast("Ecriture equilibree ajoutee au brouillard mock.", "success");
  }

  function addCashMovement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const rawAmount = Math.abs(Number(cashDraft.amount) || 0);
    if (!cashDraft.label.trim() || rawAmount <= 0) {
      pushToast("Renseignez un libelle et un montant valide pour la petite caisse.", "warning");
      return;
    }
    const signedAmount = cashDraft.type === "Decaissement" ? -rawAmount : rawAmount;
    const row = {
      id: recordId("cash"),
      time: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
      label: cashDraft.label,
      type: cashDraft.type,
      amount: signedAmount,
    };
    setCashRows((current) => [row, ...current]);
    setSelectionMeta(metaForRow("cashbox", { id: row.id, label: row.label }));
    pushToast("Mouvement de caisse ajoute dans les donnees mock.", "success");
  }

  function closeCashboxDay() {
    const baseId = Date.now().toString(36);
    const generatedEntries = cashRows.flatMap((movement, index) => {
      const amount = Math.abs(movement.amount);
      const isInflow = movement.amount >= 0;
      return [
        {
          id: `cash-entry-${baseId}-${index}-cash`,
          date: "05/05/2026",
          journal: "CAI",
          piece: `CAI-${baseId}-${index + 1}`,
          account: "571000",
          thirdParty: "-",
          label: `Petite caisse - ${movement.label}`,
          debit: isInflow ? amount : 0,
          credit: isInflow ? 0 : amount,
          analytic: "DEP-ADM",
        },
        {
          id: `cash-entry-${baseId}-${index}-counterpart`,
          date: "05/05/2026",
          journal: "CAI",
          piece: `CAI-${baseId}-${index + 1}`,
          account: isInflow ? "471000" : "606300",
          thirdParty: "-",
          label: `Contrepartie - ${movement.label}`,
          debit: isInflow ? 0 : amount,
          credit: isInflow ? amount : 0,
          analytic: "DEP-ADM",
        },
      ];
    });
    setEntryRows((current) => [...generatedEntries, ...current]);
    pushToast(`${generatedEntries.length} mouvement(s) bascule(s) dans le journal CAI.`, "success");
  }

  function applyMatching() {
    const selectedDebit = entryRows.filter((line) => selectedMatching.includes(line.id)).reduce((sum, line) => sum + line.debit, 0);
    const selectedCredit = entryRows.filter((line) => selectedMatching.includes(line.id)).reduce((sum, line) => sum + line.credit, 0);
    if (selectedDebit !== selectedCredit || selectedDebit === 0) {
      pushToast("Selection non equilibree : choisissez une constatation et un reglement.", "warning");
      return;
    }
    setSelectedMatching([]);
    pushToast("Lettrage mock applique : les lignes sont reliees debit vs credit.", "success");
  }

  function applyClosing(title: string) {
    setExerciseRows((current) =>
      current.map((exercise) =>
        exercise.id === selectedExercise
          ? { ...exercise, label: `${exercise.label.split(" - ")[0]} - ${title}` }
          : exercise,
      ),
    );
    setSelectionMeta({
      label: `${selectedExerciseInfo.label} - ${title}`,
      createdAt: "26/03/2026",
      createdBy: "Maminirina",
      updatedAt: new Date().toLocaleDateString("fr-FR"),
      updatedBy: "Admin Maminirina",
    });
    pushToast(`${title} appliquee sur ${selectedExerciseInfo.label}.`, title === "Cloture totale" ? "warning" : "success");
  }

  function addAnalyticPlan() {
    const row = {
      id: recordId("analytic-plan"),
      code: `PLAN-${analyticPlanRows.length + 1}`,
      label: `Nouveau plan analytique ${analyticPlanRows.length + 1}`,
    };
    setAnalyticPlanRows((current) => [row, ...current]);
    setSelectionMeta(metaForRow("analytics", { id: row.id, label: row.label }));
    pushToast("Plan analytique cree dans les donnees mock.", "success");
  }

  const content = {
    dashboard: renderDashboard,
    access: renderAccess,
    companies: renderCompanies,
    exercises: renderExercises,
    pcg: renderPlanComptable,
    journals: renderJournals,
    tiers: renderTiers,
    analytics: renderAnalytics,
    budget: renderBudget,
    entries: renderEntries,
    cashbox: renderCashbox,
    matching: renderMatching,
    reconciliation: renderReconciliation,
    closing: renderClosing,
    assets: renderAssets,
    reports: renderReports,
    chat: renderChat,
  }[activeModule]();
  const canCreateActive = ["access", "companies", "exercises", "pcg", "journals", "tiers", "analytics", "budget", "entries", "cashbox", "assets"].includes(activeModule);
  const configurationLinks: Array<[string, ModuleId]> = [
    ["PCG", "pcg"],
    ["Journaux", "journals"],
    ["Liste Immo", "assets"],
    ["Plan Analytique", "analytics"],
    ["Tiers", "tiers"],
    ["Lignes budgetaires", "budget"],
  ];

  if (!isAuthenticated) {
    return (
      <main className="login-page">
        <section className="login-panel animate-in">
          <div className="login-left">
            <div className="login-brand">
              <div className="brand-mark">SC</div>
              <div>
                <strong>SoftCOMPTA</strong>
                <span>ERP Comptabilite</span>
              </div>
            </div>

            <div className="login-heading">
              <span className="eyebrow">Connexion securisee</span>
              <h1>Bienvenue dans votre espace comptable</h1>
              <p>Selectionnez un profil demo et accedez a la maquette fonctionnelle ERP.</p>
            </div>

            <div className="login-demo-switch">
              <button onClick={() => fillDemoLogin("Administrateur")} type="button">
                <Icon name="shield" />
                Administrateur
              </button>
              <button onClick={() => fillDemoLogin("Simple utilisateur")} type="button">
                <Icon name="users" />
                Simple utilisateur
              </button>
            </div>

            <form className="login-form" onSubmit={handleLogin}>
              <label>
                Adresse email
                <span>
                  <Icon name="users" />
                  <input value={loginEmail} onChange={(event) => setLoginEmail(event.target.value)} placeholder="admin@softcompta.mg" type="email" />
                </span>
              </label>
              <label>
                Mot de passe
                <span>
                  <Icon name="lock" />
                  <input value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} placeholder="Mot de passe" type="password" />
                </span>
              </label>

              <div className="login-options">
                <label>
                  <input checked={rememberLogin} onChange={(event) => setRememberLogin(event.target.checked)} type="checkbox" />
                  Garder la session
                </label>
                <button onClick={() => fillDemoLogin("Administrateur")} type="button">
                  Remplir demo
                </button>
              </div>

              {loginError && <p className="login-error">{loginError}</p>}

              <button className="primary-button login-submit" type="submit">
                <Icon name="arrow" />
                Se connecter
              </button>
            </form>

            <div className="login-hint">
              <span>Admin : admin@softcompta.mg / admin</span>
              <span>Utilisateur : user@softcompta.mg / user</span>
            </div>
          </div>

          <div className="login-right">
            <div className="login-visual" aria-hidden="true">
              <div className="login-metric-card top">
                <Icon name="chart" />
                <span>Balance et tresorerie</span>
              </div>
              <div className="login-metric-card bottom">
                <Icon name="database" />
                <span>Multi-societe mock</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <div className={cx("app-shell", sidebarCollapsed && "is-collapsed", mobileSidebarOpen && "mobile-nav-open")}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">SC</div>
          <div className="brand-copy">
            <strong>SoftCOMPTA</strong>
            <span>ERP Comptabilite</span>
          </div>
        </div>

        <div className="user-panel">
          <div className="avatar">{loggedUser.initials}</div>
          <div>
            <strong>{loggedUser.name}</strong>
            <span>{loggedUser.role}</span>
          </div>
        </div>

        <nav className="nav-menu" aria-label="Navigation principale">
          {Object.entries(groupedNav).map(([group, items]) => (
            <div className="nav-group" key={group}>
              <p>{group}</p>
              {items.map((item) => (
                <button
                  className={cx("nav-item", activeModule === item.id && "active", item.standalone && "standalone")}
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  title={sidebarCollapsed ? item.label : undefined}
                  type="button"
                >
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                  {item.badge && <b>{item.badge}</b>}
                </button>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button desktop-toggle" onClick={() => setSidebarCollapsed((value) => !value)} title="Reduire le menu" type="button">
              <Icon name="menu" />
            </button>
            <button className="icon-button mobile-toggle" onClick={() => setMobileSidebarOpen((value) => !value)} title="Ouvrir le menu" type="button">
              <Icon name="menu" />
            </button>
          </div>

          <div className="topbar-tools topbar-menu compact-header-menu">
            {configurationLinks.map(([label, id]) => (
              <button className={activeModule === id ? "active" : ""} key={id} onClick={() => handleNavClick(id)} type="button">
                {label}
              </button>
            ))}
            <button className="secondary-button top-logout" onClick={handleLogout} type="button">
              <Icon name="lock" />
              Deconnexion
            </button>
          </div>
        </header>

        <main className="content" key={activeModule}>
          <section className="page-heading">
            <div>
              <span className="eyebrow">{selectedCompanyInfo.database}</span>
              <h1>{moduleTitles[activeModule]}</h1>
              <p>{selectedCompanyInfo.label} · {selectedExerciseInfo.range}</p>
            </div>
            <div className="heading-actions">
              <label className="select-shell context-select" title="Societe active">
                <Icon name="database" />
                <select value={selectedCompany} onChange={(event) => setSelectedCompany(event.target.value)}>
                  {companyRows.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="select-shell context-select" title="Exercice actif">
                <Icon name="calendar" />
                <select value={selectedExercise} onChange={(event) => setSelectedExercise(event.target.value)}>
                  {exerciseRows.map((exercise) => (
                    <option key={exercise.id} value={exercise.id}>
                      {exercise.label}
                    </option>
                  ))}
                </select>
              </label>
              <button className="secondary-button" onClick={() => pushToast("Vue actualisee avec les donnees mock.", "info")} type="button">
                <Icon name="refresh" />
                Actualiser
              </button>
              {canCreateActive && (
                <button className="primary-button" onClick={() => openCreateModal(activeModule)} type="button">
                  <Icon name="plus" />
                  Creer
                </button>
              )}
            </div>
          </section>

          {content}
        </main>

        <footer className="statusbar">
          <span>Utilisateur connecte : Admin Maminirina</span>
          <span>Element selectionne : {selectionMeta.label}</span>
          <span>Cree le {selectionMeta.createdAt} par {selectionMeta.createdBy}</span>
          <span>Derniere modification : {selectionMeta.updatedAt} par {selectionMeta.updatedBy}</span>
        </footer>
      </div>

      <div className="chat-dock" aria-label="Tchat rapide">
        <div className="chat-dock-header">
          <Icon name="message" />
          <strong>Tchat</strong>
          <span>{messages.length}</span>
        </div>
        <div className="chat-dock-body">
          {messages.slice(-2).map((message) => (
            <p key={message.id}>
              <b>{message.author}</b> {message.body}
            </p>
          ))}
        </div>
      </div>

      {modal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="mock-modal-title">
          <form className="modal" onSubmit={handleMockSubmit}>
            <div className="modal-header">
              <div>
                <span className="eyebrow">Mock fonctionnel</span>
                <h2 id="mock-modal-title">{modal.title}</h2>
              </div>
              <button className="icon-button" onClick={() => setModal(null)} title="Fermer" type="button">
                <Icon name="close" />
              </button>
            </div>
            <div className="form-grid">{renderModalFields(modal)}</div>
            <div className="modal-footer">
              <button className="secondary-button" onClick={() => setModal(null)} type="button">
                <Icon name="close" />
                Annuler
              </button>
              <button className="primary-button" type="submit">
                <Icon name="save" />
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}

      {detail && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-modal-title">
          <div className="modal detail-modal">
            <div className="modal-header">
              <div>
                <span className="eyebrow">Interrogation</span>
                <h2 id="detail-modal-title">{detail.title}</h2>
                <p>{detail.description}</p>
              </div>
              <button className="icon-button" onClick={() => setDetail(null)} title="Fermer" type="button">
                <Icon name="close" />
              </button>
            </div>
            <DataTable
              rows={detail.rows}
              search=""
              columns={[
                { key: "journal", label: "Journal", render: (row) => row.journal },
                { key: "date", label: "Date", render: (row) => row.date },
                { key: "piece", label: "Piece", render: (row) => row.piece },
                { key: "account", label: "Compte", render: (row) => row.account },
                { key: "label", label: "Libelle", render: (row) => row.label },
                { key: "debit", label: "Debit", align: "right", render: (row) => money(row.debit) },
                { key: "credit", label: "Credit", align: "right", render: (row) => money(row.credit) },
              ]}
            />
          </div>
        </div>
      )}

      <div className="toast-stack" aria-live="polite">
        {toasts.map((toast) => (
          <div className={cx("toast", toast.tone)} key={toast.id}>
            <Icon name={toast.tone === "warning" ? "bell" : "check"} />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );

  function renderModalFields(state: ModalState) {
    const row = state.row ?? {};
    const value = (key: string, fallback = "") => String(row[key] ?? fallback);
    const checked = (key: string, fallback = false) => Boolean(row[key] ?? fallback);

    if (state.context === "access") {
      return (
        <>
          <label>
            Utilisateur
            <input name="user" defaultValue={value("user", "Nouvel utilisateur")} required />
          </label>
          <label>
            Role
            <select name="role" defaultValue={value("role", "Simple utilisateur")}>
              <option>Administrateur</option>
              <option>Simple utilisateur</option>
            </select>
          </label>
          {[
            ["create", "Ajout"],
            ["read", "Lecture"],
            ["update", "Modification"],
            ["remove", "Suppression"],
            ["locked", "Acces interdit"],
          ].map(([name, label]) => (
            <label className="checkbox-row" key={name}>
              <input name={name} type="checkbox" defaultChecked={checked(name, name === "read")} />
              <span>{label}</span>
            </label>
          ))}
        </>
      );
    }

    if (state.context === "companies") {
      return (
        <>
          <label>
            Societe
            <input name="label" defaultValue={value("label", "Nouvelle societe")} required />
          </label>
          <label>
            Base de donnees
            <input name="database" defaultValue={value("database", "softcompta_nouvelle_base")} required />
          </label>
        </>
      );
    }

    if (state.context === "exercises") {
      const [start = "01/01/2026", end = "31/12/2026"] = value("range", "01/01/2026 - 31/12/2026").split(" - ");
      return (
        <>
          <label>
            Code / reference
            <input name="label" defaultValue={value("label", "Exercice 2026")} required />
          </label>
          <label>
            Date debut
            <input name="start" defaultValue={start} required />
          </label>
          <label>
            Date fin
            <input name="end" defaultValue={end} required />
          </label>
          <label>
            Regle
            <input value="Maximum 1 an, 10 exercices maximum" readOnly />
          </label>
        </>
      );
    }

    if (state.context === "pcg") {
      return (
        <>
          <label>
            Numero de compte
            <input name="number" defaultValue={value("number", "607000")} required />
          </label>
          <label>
            Intitule
            <input name="label" defaultValue={value("label", "Compte a creer")} required />
          </label>
          <label>
            Racine
            <input name="root" defaultValue={value("root", "60")} required />
          </label>
          <label>
            Compte budgetaire rattache
            <input name="budget" defaultValue={value("budget", "ADM-OPS")} />
          </label>
          <label>
            Total debit
            <input name="debit" defaultValue={value("debit", "0")} />
          </label>
          <label>
            Total credit
            <input name="credit" defaultValue={value("credit", "0")} />
          </label>
          <label className="checkbox-row">
            <input name="tiersRequired" type="checkbox" defaultChecked={checked("tiersRequired")} />
            <span>Compte tiers obligatoire</span>
          </label>
        </>
      );
    }

    if (state.context === "journals") {
      return (
        <>
          <label>
            Code journal
            <input name="code" defaultValue={value("code", "OD")} required />
          </label>
          <label>
            Intitule
            <input name="label" defaultValue={value("label", "Operations diverses")} required />
          </label>
          <label>
            Type
            <select name="type" defaultValue={value("type", "Generale")}>
              <option>Tresorerie</option>
              <option>Achat</option>
              <option>Vente</option>
              <option>Generale</option>
            </select>
          </label>
          <label>
            Compte rattache
            <input name="linkedAccount" defaultValue={value("linkedAccount", "-")} />
          </label>
          <label>
            Statut
            <select name="status" defaultValue={value("status", "Actif")}>
              <option>Actif</option>
              <option>Controle</option>
            </select>
          </label>
        </>
      );
    }

    if (state.context === "tiers") {
      return (
        <>
          <label>
            Code tiers
            <input name="code" defaultValue={value("code", "CLI-NEW")} required />
          </label>
          <label>
            Intitule tiers
            <input name="label" defaultValue={value("label", "Nouveau tiers")} required />
          </label>
          <label>
            Sous-type
            <select name="category" defaultValue={value("category", "Client")}>
              <option>Client</option>
              <option>Fournisseur</option>
              <option>Salarie</option>
            </select>
          </label>
          <label>
            Compte collectif
            <input name="collective" defaultValue={value("collective", "411100")} required />
          </label>
          <label>
            Adresse
            <input name="address" defaultValue={value("address", "Adresse du tiers")} />
          </label>
          <label>
            Region
            <input name="region" defaultValue={value("region", "Analamanga")} />
          </label>
          <label>
            Pays
            <input name="country" defaultValue={value("country", "Madagascar")} />
          </label>
          <label>
            Telephone
            <input name="phone" defaultValue={value("phone", "+261 ")} />
          </label>
          <label>
            NIF
            <input name="nif" defaultValue={value("nif", "-")} />
          </label>
          <label>
            STAT
            <input name="stat" defaultValue={value("stat", "-")} />
          </label>
          <label>
            RCS
            <input name="rcs" defaultValue={value("rcs", "-")} />
          </label>
          <label>
            Total debit
            <input name="debit" defaultValue={value("debit", "0")} />
          </label>
          <label>
            Total credit
            <input name="credit" defaultValue={value("credit", "0")} />
          </label>
        </>
      );
    }

    if (state.context === "analytics") {
      return (
        <>
          <label>
            Numero analytique
            <input name="number" defaultValue={value("number", "DEP-NEW")} required />
          </label>
          <label>
            Intitule
            <input name="label" defaultValue={value("label", "Nouveau compte analytique")} required />
          </label>
          <label>
            Plan analytique
            <input name="plan" defaultValue={value("plan", "Departements")} />
          </label>
          <label>
            Total debit
            <input name="debit" defaultValue={value("debit", "0")} />
          </label>
          <label>
            Total credit
            <input name="credit" defaultValue={value("credit", "0")} />
          </label>
        </>
      );
    }

    if (state.context === "budget") {
      return (
        <>
          <label>
            Numero / poste
            <input name="account" defaultValue={value("account", "BUD-NEW")} required />
          </label>
          <label>
            Intitule
            <input name="label" defaultValue={value("label", "Nouvelle ligne budgetaire")} required />
          </label>
          <label>
            Budget annuel
            <input name="annual" defaultValue={value("annual", "12000000")} required />
          </label>
          <label>
            Realisation
            <input name="realized" defaultValue={value("realized", "0")} />
          </label>
          <label>
            Comptes rattaches / responsable
            <input name="owner" defaultValue={value("owner", "Controle budgetaire")} />
          </label>
        </>
      );
    }

    if (state.context === "assets") {
      return (
        <>
          <label>
            Code immo
            <input name="code" defaultValue={value("code", "IMMO-NEW")} required />
          </label>
          <label>
            Intitule
            <input name="label" defaultValue={value("label", "Nouvelle immobilisation")} required />
          </label>
          <label>
            Type
            <input name="type" defaultValue={value("type", "Materiel informatique")} />
          </label>
          <label>
            Fournisseur
            <input name="supplier" defaultValue={value("supplier", "FRS-014")} />
          </label>
          <label>
            Valeur acquisition
            <input name="value" defaultValue={value("value", "1000000")} />
          </label>
          <label>
            Date acquisition
            <input name="acquisitionDate" defaultValue={value("acquisitionDate", "05/05/2026")} />
          </label>
          <label>
            Nombre
            <input name="quantity" defaultValue={value("quantity", "1")} />
          </label>
          <label>
            Affectation
            <input name="assignment" defaultValue={value("assignment", "DEP-ADM")} />
          </label>
          <label>
            Compte par defaut
            <input name="account" defaultValue={value("account", "218300")} />
          </label>
          <label>
            Nombre d'annees
            <input name="amortizationYears" defaultValue={value("amortizationYears", "4")} />
          </label>
          <label>
            Type de calcul
            <select name="calcType" defaultValue={value("calcType", "Mensuel")}>
              <option>Mensuel</option>
              <option>Annuel</option>
            </select>
          </label>
          <label>
            Taux amortissement
            <input name="amortization" defaultValue={value("amortization", "0")} />
          </label>
          <label>
            Statut
            <select name="status" defaultValue={value("status", "En service")}>
              <option>En service</option>
              <option>En cours</option>
              <option>Sortie</option>
            </select>
          </label>
        </>
      );
    }

    if (state.context === "entries") {
      return (
        <>
          <label>
            Date ecriture
            <input name="date" defaultValue={entryDraft.date} required />
          </label>
          <label>
            Date saisie
            <input name="inputDate" defaultValue={entryDraft.inputDate} required />
          </label>
          <label>
            Journal
            <input name="journal" defaultValue={entryDraft.journal} required />
          </label>
          <label>
            N facture
            <input name="invoice" defaultValue={entryDraft.invoice} />
          </label>
          <label>
            Reference
            <input name="piece" defaultValue={entryDraft.reference} required />
          </label>
          <label>
            Reference technique
            <input name="reference" defaultValue={entryDraft.reference} />
          </label>
          <label>
            Compte general
            <input name="account" defaultValue="606300" required />
          </label>
          <label>
            Tiers
            <input name="thirdParty" defaultValue="FRS-014" />
          </label>
          <label>
            Libelle
            <input name="label" defaultValue="Ecriture creee depuis modal" />
          </label>
          <label>
            Devise
            <select name="currency" defaultValue={entryDraft.currency}>
              <option>MGA</option>
              <option>EUR</option>
              <option>USD</option>
            </select>
          </label>
          <label>
            Cours
            <input name="rate" defaultValue={entryDraft.rate} />
          </label>
          <label>
            Montant devise debit
            <input name="currencyDebit" defaultValue={entryDraft.currencyDebit} />
          </label>
          <label>
            Montant devise credit
            <input name="currencyCredit" defaultValue={entryDraft.currencyCredit} />
          </label>
          <label>
            Debit
            <input name="debit" defaultValue={entryDraft.debit} />
          </label>
          <label>
            Credit
            <input name="credit" defaultValue="0" />
          </label>
          <label>
            Affectation analytique
            <input name="analytic" defaultValue="DEP-ADM" />
          </label>
        </>
      );
    }

    if (state.context === "cashbox") {
      return (
        <>
          <label>
            Libelle
            <input name="label" defaultValue={cashDraft.label} required />
          </label>
          <label>
            Type
            <select name="type" defaultValue={cashDraft.type}>
              <option>Fond</option>
              <option>Encaissement</option>
              <option>Decaissement</option>
            </select>
          </label>
          <label>
            Montant
            <input name="amount" defaultValue={cashDraft.amount} required />
          </label>
        </>
      );
    }

    return (
      <>
        <label>
          Code
          <input name="code" defaultValue={`${state.context.toUpperCase()}-001`} />
        </label>
        <label>
          Intitule
          <input name="label" defaultValue={`Fiche ${moduleTitles[state.context]}`} />
        </label>
      </>
    );
  }

  function renderDashboard() {
    const totalDebit = accountRows.reduce((sum, row) => sum + row.debit, 0);
    const totalCredit = accountRows.reduce((sum, row) => sum + row.credit, 0);
    const budgetRate = Math.round((budgetRows.reduce((sum, row) => sum + row.realized, 0) / Math.max(1, budgetRows.reduce((sum, row) => sum + row.annual, 0))) * 100);

    return (
      <div className="dashboard-grid animate-in">
        <InfoBox icon="chart" label="Mouvements debit" value={compact(totalDebit)} tone="teal" detail="Annee en cours" />
        <InfoBox icon="wallet" label="Mouvements credit" value={compact(totalCredit)} tone="ruby" detail="Annee en cours" />
        <InfoBox icon="target" label="Execution budget" value={`${budgetRate}%`} tone="amber" detail="Tous postes" />
        <InfoBox icon="asset" label="Immobilisations" value={assetRows.length.toString()} tone="green" detail="Fiches actives" />

        <section className="wide-panel process-map">
          <PanelTitle icon="layers" title="Fenetre ERP proposee" action={<StatusPill tone="success">POC faisable</StatusPill>} />
          <div className="erp-map">
            <div className="map-zone top">
              <strong>Configurations</strong>
              <span>PCG · Journaux · Tiers · Analytique · Exercices</span>
            </div>
            <div className="map-zone side">
              <strong>Elements de structure</strong>
              <span>Societes · Bases · Budgets · Immobilisations</span>
            </div>
            <div className="map-zone center">
              <strong>Traitements</strong>
              <span>Saisie · Lettrage · Rapprochement · Petite caisse · Cloture</span>
            </div>
            <div className="map-zone bottom">
              <strong>Barre de suivi</strong>
              <span>Creation · Derniere modification · Acteur</span>
            </div>
            <div className="map-zone chat">
              <strong>Tchat</strong>
              <span>Utilisateur · Groupe finance</span>
            </div>
          </div>
        </section>

        <section className="panel">
          <PanelTitle icon="check" title="Modules du POC" />
          <div className="module-checklist">
            {[
              "Acces",
              "Multi-societes",
              "Exercices",
              "PCG",
              "Journaux",
              "Tiers",
              "Budgets",
              "Ecritures",
              "Immobilisations",
              "Etats financiers",
            ].map((item) => (
              <button key={item} onClick={() => pushToast(`${item} : faisable dans le POC.`, "info")} type="button">
                <Icon name="check" />
                <span>{item}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <PanelTitle icon="bell" title="Controle du jour" />
          <div className="timeline">
            <TimelineItem time="08:00" title="Exercice 2026 ouvert" detail="Periode avril en lecture/ecriture" />
            <TimelineItem time="09:15" title="Import tiers" detail="4 lignes controlees depuis Excel" />
            <TimelineItem time="10:30" title="Rapprochement BQ1" detail={`${reconciled.length} ecriture(s) pointee(s)`} />
            <TimelineItem time="11:05" title="Budget" detail={`${budgetRate}% de realisation consolidee`} />
          </div>
        </section>

        <section className="wide-panel">
          <PanelTitle icon="chart" title="Synthese budgetaire" action={<button className="ghost-button" onClick={() => handleNavClick("budget")} type="button"><Icon name="arrow" />Ouvrir</button>} />
          <div className="budget-bars">
            {budgetRows.map((line) => (
              <ProgressRow key={line.id} label={line.label} value={line.realized} max={line.annual} />
            ))}
          </div>
        </section>
      </div>
    );
  }

  function renderAccess() {
    return (
      <ConfigPanel
        icon="shield"
        summary="Profils administrateur, utilisateur et consultation avec droits ajout, lecture, modification, suppression ou acces interdit."
        toolbarContext="access"
      >
        <DataTable
          rows={accessData}
          search={search}
          columns={[
            { key: "user", label: "Utilisateur", render: (row) => row.user },
            { key: "role", label: "Role", render: (row) => <StatusPill tone={row.role === "Administrateur" ? "success" : "info"}>{row.role}</StatusPill> },
            { key: "create", label: "Ajout", align: "center", render: (row) => <CheckCell active={row.create} /> },
            { key: "read", label: "Lecture", align: "center", render: (row) => <CheckCell active={row.read} /> },
            { key: "update", label: "Modification", align: "center", render: (row) => <CheckCell active={row.update} /> },
            { key: "remove", label: "Suppression", align: "center", render: (row) => <CheckCell active={row.remove} /> },
            { key: "locked", label: "Acces", render: (row) => <StatusPill tone={row.locked ? "warning" : "success"}>{row.locked ? "Restreint" : "Autorise"}</StatusPill> },
            { key: "actions", label: "Actions", align: "center", render: (row) => rowActions("access", row) },
          ]}
        />
      </ConfigPanel>
    );
  }

  function renderCompanies() {
    return (
      <ConfigPanel icon="building" summary="Creation et selection de bases comptables par societe, avec limite dependante du serveur." toolbarContext="companies">
        <div className="company-grid">
          {companyRows.map((company) => (
            <div className={cx("company-card", selectedCompany === company.id && "active")} key={company.id}>
              <button className="company-main" onClick={() => { setSelectedCompany(company.id); setSelectionMeta(metaForRow("companies", company)); }} type="button">
                <Icon name="database" />
                <strong>{company.label}</strong>
                <span>{company.database}</span>
                <small>{selectedCompany === company.id ? "Base active" : "Disponible"}</small>
              </button>
              {rowActions("companies", company)}
            </div>
          ))}
        </div>
      </ConfigPanel>
    );
  }

  function renderExercises() {
    return (
      <ConfigPanel icon="calendar" summary="Jusqu'a dix exercices comptables, chacun inferieur ou egal a un an." toolbarContext="exercises">
        <div className="exercise-list">
          {exerciseRows.map((exercise, index) => (
            <div className={cx("exercise-row", selectedExercise === exercise.id && "active")} key={exercise.id}>
              <div>
                <strong>{exercise.label}</strong>
                <span>{exercise.range}</span>
              </div>
              <div className="exercise-actions">
                <StatusPill tone={index === 0 ? "success" : "info"}>{index === 0 ? "Ouvert" : "Archive"}</StatusPill>
                <button className="icon-button" onClick={() => setSelectedExercise(exercise.id)} title="Selectionner" type="button">
                  <Icon name="check" />
                </button>
                {index === 0 && (
                  <button className="icon-button danger" onClick={() => deleteRecord("exercises", exercise)} title="Supprimer" type="button">
                    <Icon name="trash" />
                  </button>
                )}
                <button className="icon-button" onClick={() => openEditModal("exercises", exercise)} title="Modifier" type="button">
                  <Icon name="edit" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </ConfigPanel>
    );
  }

  function renderPlanComptable() {
    return (
      <ConfigPanel icon="book" summary="PCG personnalisable avec import Excel, compte budgetaire rattache et interrogation grand livre." toolbarContext="pcg">
        <DataTable
          rows={accountRows}
          search={search}
          columns={[
            { key: "number", label: "Compte", render: (row) => <strong>{row.number}</strong> },
            { key: "label", label: "Intitule", render: (row) => row.label },
            { key: "root", label: "Racine", render: (row) => row.root },
            { key: "budget", label: "Budget", render: (row) => row.budget },
            { key: "tiers", label: "Tiers", align: "center", render: (row) => <CheckCell active={row.tiersRequired} /> },
            { key: "debit", label: "Debit", align: "right", render: (row) => money(row.debit) },
            { key: "credit", label: "Credit", align: "right", render: (row) => money(row.credit) },
            { key: "action", label: "Actions", align: "center", render: (row) => rowActions("pcg", row, <button className="table-action" onClick={() => interrogateAccount(`Grand livre du compte ${row.number}`, (line) => line.account === row.number)} title="Interroger" type="button"><Icon name="search" /></button>) },
          ]}
        />
      </ConfigPanel>
    );
  }

  function renderJournals() {
    return (
      <ConfigPanel icon="journal" summary="Journaux tresorerie, achat, vente et generale avec compte rattache pour banque ou caisse." toolbarContext="journals">
        <DataTable
          rows={journalRows}
          search={search}
          columns={[
            { key: "code", label: "Code", render: (row) => <strong>{row.code}</strong> },
            { key: "label", label: "Intitule", render: (row) => row.label },
            { key: "type", label: "Type", render: (row) => <StatusPill tone={row.type === "Tresorerie" ? "success" : "info"}>{row.type}</StatusPill> },
            { key: "linked", label: "Compte rattache", render: (row) => row.linkedAccount },
            { key: "status", label: "Statut", render: (row) => <StatusPill tone={row.status === "Actif" ? "success" : "warning"}>{row.status}</StatusPill> },
            { key: "actions", label: "Actions", align: "center", render: (row) => rowActions("journals", row) },
          ]}
        />
      </ConfigPanel>
    );
  }

  function renderTiers() {
    return (
      <ConfigPanel icon="users" summary="Clients, fournisseurs et salaries avec compte collectif, coordonnees et interrogation grand livre." toolbarContext="tiers">
        <DataTable
          rows={thirdPartyRows}
          search={search}
          columns={[
            { key: "code", label: "Code tiers", render: (row) => <strong>{row.code}</strong> },
            { key: "label", label: "Intitule", render: (row) => row.label },
            { key: "category", label: "Sous-type", render: (row) => <StatusPill tone="info">{row.category ?? "Client"}</StatusPill> },
            { key: "collective", label: "Collectif", render: (row) => row.collective },
            { key: "address", label: "Adresse", render: (row) => row.address ?? "-" },
            { key: "region", label: "Region", render: (row) => row.region ?? "-" },
            { key: "country", label: "Pays", render: (row) => row.country },
            { key: "phone", label: "Telephone", render: (row) => row.phone },
            { key: "nif", label: "NIF", render: (row) => row.nif ?? "-" },
            { key: "stat", label: "STAT", render: (row) => row.stat ?? "-" },
            { key: "rcs", label: "RCS", render: (row) => row.rcs ?? "-" },
            { key: "debit", label: "Debit", align: "right", render: (row) => money(row.debit) },
            { key: "credit", label: "Credit", align: "right", render: (row) => money(row.credit) },
            { key: "actions", label: "Actions", align: "center", render: (row) => rowActions("tiers", row, <button className="table-action" onClick={() => interrogateAccount(`Grand livre du tiers ${row.code}`, (line) => line.thirdParty === row.code)} title="Interroger" type="button"><Icon name="search" /></button>) },
          ]}
        />
      </ConfigPanel>
    );
  }

  function renderAnalytics() {
    return (
      <ConfigPanel icon="pie" summary="Plusieurs plans analytiques en parallele et multi-ventilation par ligne d'ecriture." toolbarContext="analytics">
        <div className="submodule-strip">
          <div>
            <strong>Plans analytiques</strong>
            <span>Creation, modification et suppression logique des plans.</span>
          </div>
          <button className="secondary-button" onClick={addAnalyticPlan} type="button">
            <Icon name="plus" />
            Plan
          </button>
        </div>
        <div className="config-chips">
          {analyticPlanRows.map((plan) => (
            <button className="chip-button" key={plan.id} onClick={() => pushToast(`${plan.code} - ${plan.label} selectionne.`, "info")} type="button">
              {plan.code} · {plan.label}
            </button>
          ))}
        </div>
        <DataTable
          rows={analyticRows}
          search={search}
          columns={[
            { key: "number", label: "Compte analytique", render: (row) => <strong>{row.number}</strong> },
            { key: "label", label: "Intitule", render: (row) => row.label },
            { key: "plan", label: "Plan", render: (row) => <StatusPill tone="info">{row.plan}</StatusPill> },
            { key: "debit", label: "Debit", align: "right", render: (row) => money(row.debit) },
            { key: "credit", label: "Credit", align: "right", render: (row) => money(row.credit) },
            { key: "actions", label: "Actions", align: "center", render: (row) => rowActions("analytics", row, <button className="table-action" onClick={() => interrogateAccount(`Grand livre analytique ${row.number}`, (line) => line.analytic === row.number)} title="Interroger" type="button"><Icon name="search" /></button>) },
          ]}
        />
      </ConfigPanel>
    );
  }

  function renderBudget() {
    const realized = budgetRows.reduce((sum, line) => sum + line.realized, 0);
    const annual = budgetRows.reduce((sum, line) => sum + line.annual, 0);
    const months = ["Jan", "Fev", "Mar", "Avr", "Mai", "Juin", "Juil", "Aout"];
    return (
      <div className="standalone-layout animate-in">
        <StandaloneHero
          icon="target"
          title="Budget standalone"
          status="Pret pour extraction"
          subtitle="Budgets par compte general ou par poste, repartition mensuelle, realisation et ecarts."
        />
        <div className="standalone-grid">
          <section className="panel">
            <PanelTitle icon="target" title="Execution consolidee" />
            <div className="big-meter">
              <span>{Math.round((realized / annual) * 100)}%</span>
              <ProgressBar value={realized} max={annual} />
              <small>{money(realized)} realises sur {money(annual)}</small>
            </div>
            <div className="month-bars">
              {months.map((month, index) => (
                <div key={month}>
                  <i style={{ height: `${34 + index * 7}%` }} />
                  <span>{month}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="wide-panel">
            <PanelTitle icon="chart" title="Lignes budgetaires" action={<button className="ghost-button" onClick={() => openCreateModal("budget")} type="button"><Icon name="plus" />Ajouter</button>} />
            <div className="budget-bars">
              {budgetRows.map((line) => (
                <div className="progress-row actionable" key={line.id}>
                  <div>
                    <strong>{line.account} · {line.label}</strong>
                    <span>{line.owner} · Ecart {money(line.annual - line.realized)}</span>
                  </div>
                  <ProgressBar value={line.realized} max={line.annual} />
                  <b>{Math.round((line.realized / Math.max(1, line.annual)) * 100)}%</b>
                  {rowActions("budget", line, <button className="table-action" onClick={() => pushToast(`Realisation budgetaire ${line.account} affichee.`, "info")} title="Realisation" type="button"><Icon name="search" /></button>)}
                </div>
              ))}
            </div>
            <div className="table-spacer">
              <DataTable
                rows={budgetRows}
                search={search}
                columns={[
                  { key: "account", label: "Numero", render: (row) => <strong>{row.account}</strong> },
                  { key: "label", label: "Intitule", render: (row) => row.label },
                  { key: "annual", label: "Total budget", align: "right", render: (row) => money(row.annual) },
                  { key: "realized", label: "Total realisation", align: "right", render: (row) => money(row.realized) },
                  { key: "gap", label: "Ecart", align: "right", render: (row) => money(row.annual - row.realized) },
                  { key: "owner", label: "Comptes rattaches", render: (row) => row.owner },
                  { key: "actions", label: "Actions", align: "center", render: (row) => rowActions("budget", row) },
                ]}
              />
            </div>
          </section>
        </div>
      </div>
    );
  }

  function renderEntries() {
    const debit = Number(entryDraft.debit) || 0;
    const credit = Number(entryDraft.credit) || 0;
    const isMonthlyMode = entryDraft.mode === "mois-journal";
    return (
      <div className="entry-layout animate-in">
        <section className="panel entry-form">
          <PanelTitle icon="edit" title="Saisie des ecritures" />
          <div className="segmented entry-mode">
            <button className={isMonthlyMode ? "active" : ""} onClick={() => setEntryDraft({ ...entryDraft, mode: "mois-journal" })} type="button">
              Mois + journal
            </button>
            <button className={!isMonthlyMode ? "active" : ""} onClick={() => setEntryDraft({ ...entryDraft, mode: "kilometrique" })} type="button">
              Saisie kilometrique
            </button>
          </div>
          <div className="form-grid compact">
            <label>
              Mois de saisie
              <select value={entryDraft.month} onChange={(event) => setEntryDraft({ ...entryDraft, month: event.target.value })}>
                {["Janvier 2026", "Fevrier 2026", "Mars 2026", "Avril 2026", "Mai 2026"].map((month) => (
                  <option key={month}>{month}</option>
                ))}
              </select>
            </label>
            <label>
              Journal correspondant
              <select value={entryDraft.journal} onChange={(event) => setEntryDraft({ ...entryDraft, journal: event.target.value })}>
                {journalRows.map((journal) => (
                  <option key={journal.id}>{journal.code}</option>
                ))}
              </select>
            </label>
            <label>
              Date ecriture
              <input value={entryDraft.date} onChange={(event) => setEntryDraft({ ...entryDraft, date: event.target.value })} />
            </label>
            <label>
              Date saisie
              <input value={entryDraft.inputDate} onChange={(event) => setEntryDraft({ ...entryDraft, inputDate: event.target.value })} />
            </label>
            <label>
              N facture
              <input value={entryDraft.invoice} onChange={(event) => setEntryDraft({ ...entryDraft, invoice: event.target.value })} />
            </label>
            <label>
              Reference
              <input value={entryDraft.reference} onChange={(event) => setEntryDraft({ ...entryDraft, reference: event.target.value })} />
            </label>
            <label>
              Compte general
              <input value={entryDraft.account} onChange={(event) => setEntryDraft({ ...entryDraft, account: event.target.value })} />
            </label>
            <label>
              Compte tiers
              <select value={entryDraft.thirdParty} onChange={(event) => setEntryDraft({ ...entryDraft, thirdParty: event.target.value })}>
                <option>-</option>
                {thirdPartyRows.map((thirdParty) => (
                  <option key={thirdParty.id}>{thirdParty.code}</option>
                ))}
              </select>
            </label>
            <label className="field-wide">
              Libelle
              <input value={entryDraft.label} onChange={(event) => setEntryDraft({ ...entryDraft, label: event.target.value })} />
            </label>
            <label>
              Devise
              <select value={entryDraft.currency} onChange={(event) => setEntryDraft({ ...entryDraft, currency: event.target.value })}>
                <option>MGA</option>
                <option>EUR</option>
                <option>USD</option>
              </select>
            </label>
            <label>
              Cours
              <input value={entryDraft.rate} onChange={(event) => setEntryDraft({ ...entryDraft, rate: event.target.value })} />
            </label>
            <label>
              Montant devise debit
              <input value={entryDraft.currencyDebit} onChange={(event) => setEntryDraft({ ...entryDraft, currencyDebit: event.target.value })} />
            </label>
            <label>
              Montant devise credit
              <input value={entryDraft.currencyCredit} onChange={(event) => setEntryDraft({ ...entryDraft, currencyCredit: event.target.value })} />
            </label>
            <label>
              Montant monnaie debit
              <input value={entryDraft.debit} onChange={(event) => setEntryDraft({ ...entryDraft, debit: event.target.value })} />
            </label>
            <label>
              Montant monnaie credit
              <input value={entryDraft.credit} onChange={(event) => setEntryDraft({ ...entryDraft, credit: event.target.value })} />
            </label>
            <label className="field-wide">
              Affectation analytique
              <select value={entryDraft.analytic} onChange={(event) => setEntryDraft({ ...entryDraft, analytic: event.target.value })}>
                {analyticRows.map((analytic) => (
                  <option key={analytic.id}>{analytic.number}</option>
                ))}
              </select>
            </label>
          </div>
          {isMonthlyMode && <div className="mode-note">Mode mois + journal : le journal et le mois filtrent le brouillard comptable avant validation.</div>}
          {!isMonthlyMode && <div className="mode-note">Mode kilometrique : saisie continue de lignes multi-journaux, adaptee aux volumes importants.</div>}
          <div className={cx("balance-indicator", debit === credit ? "balanced" : "unbalanced")}>
            <Icon name={debit === credit ? "check" : "bell"} />
            <span>Debit {money(debit)} · Credit {money(credit)}</span>
          </div>
          <button className="primary-button full" onClick={saveEntryDraft} type="button">
            <Icon name="save" />
            Valider la saisie
          </button>
        </section>

        <section className="wide-panel">
          <PanelTitle icon="journal" title="Lignes recentes" />
          <DataTable
            rows={entryRows}
            search={search}
            columns={[
              { key: "date", label: "Date", render: (row) => row.date },
              { key: "inputDate", label: "Date saisie", render: (row) => row.inputDate ?? "-" },
              { key: "journal", label: "Journal", render: (row) => <StatusPill tone="info">{row.journal}</StatusPill> },
              { key: "piece", label: "Piece", render: (row) => row.piece },
              { key: "invoice", label: "N facture", render: (row) => row.invoice ?? "-" },
              { key: "reference", label: "Reference", render: (row) => row.reference ?? row.piece },
              { key: "account", label: "Compte", render: (row) => row.account },
              { key: "third", label: "Tiers", render: (row) => row.thirdParty },
              { key: "label", label: "Libelle", render: (row) => row.label },
              { key: "currency", label: "Devise", render: (row) => row.currency ?? "MGA" },
              { key: "rate", label: "Cours", align: "right", render: (row) => row.rate ?? 1 },
              { key: "currencyDebit", label: "Devise debit", align: "right", render: (row) => money(row.currencyDebit ?? row.debit) },
              { key: "currencyCredit", label: "Devise credit", align: "right", render: (row) => money(row.currencyCredit ?? row.credit) },
              { key: "debit", label: "Debit", align: "right", render: (row) => money(row.debit) },
              { key: "credit", label: "Credit", align: "right", render: (row) => money(row.credit) },
              { key: "analytic", label: "Affectation", render: (row) => row.analytic },
            ]}
          />
        </section>
      </div>
    );
  }

  function renderCashbox() {
    const total = cashRows.reduce((sum, row) => sum + row.amount, 0);
    const inflow = cashRows.filter((row) => row.amount > 0).reduce((sum, row) => sum + row.amount, 0);
    const outflow = Math.abs(cashRows.filter((row) => row.amount < 0).reduce((sum, row) => sum + row.amount, 0));
    return (
      <div className="cash-layout animate-in">
        <InfoBox icon="cash" label="Solde du jour" value={money(total)} tone="teal" detail="Journal CAI" />
        <InfoBox icon="plus" label="Encaissements" value={money(inflow)} tone="green" detail="Journee ouverte" />
        <InfoBox icon="wallet" label="Decaissements" value={money(outflow)} tone="ruby" detail="Journee ouverte" />
        <section className="panel cash-entry-panel">
          <PanelTitle icon="edit" title="Saisie caisse" />
          <form className="form-grid one" onSubmit={addCashMovement}>
            <label>
              Libelle
              <input value={cashDraft.label} onChange={(event) => setCashDraft({ ...cashDraft, label: event.target.value })} />
            </label>
            <label>
              Type
              <select value={cashDraft.type} onChange={(event) => setCashDraft({ ...cashDraft, type: event.target.value })}>
                <option>Encaissement</option>
                <option>Decaissement</option>
                <option>Fond</option>
              </select>
            </label>
            <label>
              Montant
              <input value={cashDraft.amount} onChange={(event) => setCashDraft({ ...cashDraft, amount: event.target.value })} />
            </label>
            <button className="primary-button full" type="submit">
              <Icon name="plus" />
              Ajouter mouvement
            </button>
          </form>
        </section>
        <section className="wide-panel">
          <PanelTitle icon="cash" title="Mouvements de petite caisse" action={<button className="primary-button" onClick={closeCashboxDay} type="button"><Icon name="lock" />Cloturer</button>} />
          <div className="cash-list">
            {cashRows.map((movement) => (
              <div className="cash-row" key={movement.id}>
                <span>{movement.time}</span>
                <strong>{movement.label}</strong>
                <StatusPill tone={movement.amount >= 0 ? "success" : "warning"}>{movement.type}</StatusPill>
                <b>{money(movement.amount)}</b>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  function renderMatching() {
    const selectedDebit = entryRows.filter((line) => selectedMatching.includes(line.id)).reduce((sum, line) => sum + line.debit, 0);
    const selectedCredit = entryRows.filter((line) => selectedMatching.includes(line.id)).reduce((sum, line) => sum + line.credit, 0);
    return (
      <div className="matching-layout animate-in">
        <section className="panel">
          <PanelTitle icon="link" title="Solde a lettrer" />
          <div className={cx("match-total", selectedDebit === selectedCredit && selectedDebit > 0 && "ok")}>
            <strong>{money(selectedDebit - selectedCredit)}</strong>
            <span>Debit {money(selectedDebit)} · Credit {money(selectedCredit)}</span>
          </div>
          <button className="primary-button full" onClick={applyMatching} type="button">
            <Icon name="link" />
            Lettrer la selection
          </button>
        </section>
        <section className="wide-panel">
          <PanelTitle icon="users" title="Compte CLI-001 / 411100" />
          <div className="selectable-lines">
            {entryRows.filter((line) => line.thirdParty === "CLI-001").map((line) => (
              <button className={cx("selectable-row", selectedMatching.includes(line.id) && "selected")} key={line.id} onClick={() => toggleMatching(line.id)} type="button">
                <Icon name={selectedMatching.includes(line.id) ? "check" : "plus"} />
                <span>{line.date}</span>
                <strong>{line.label}</strong>
                <b>{money(line.debit || line.credit)}</b>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  function renderReconciliation() {
    return (
      <div className="reconciliation-layout animate-in">
        <section className="panel">
          <PanelTitle icon="bank" title="Parametres" />
          <div className="form-grid one">
            <label>
              Journal banque
              <select defaultValue="BQ1">
                <option>BQ1</option>
                <option>CAI</option>
              </select>
            </label>
            <label>
              Date de rapprochement
              <input defaultValue="30/04/2026" />
            </label>
          </div>
          <div className="mini-stat">
            <strong>{reconciled.length}/{entryRows.filter((line) => line.journal === "BQ1").length}</strong>
            <span>Ecritures pointees</span>
          </div>
        </section>
        <section className="wide-panel">
          <PanelTitle icon="bank" title="Ecritures banque non rapprochees" />
          <div className="selectable-lines">
            {entryRows.filter((line) => line.journal === "BQ1").map((line) => (
              <button className={cx("selectable-row", reconciled.includes(line.id) && "selected")} key={line.id} onClick={() => toggleReconciled(line.id)} type="button">
                <Icon name={reconciled.includes(line.id) ? "check" : "plus"} />
                <span>{line.date}</span>
                <strong>{line.piece} · {line.label}</strong>
                <b>{money(line.debit || line.credit)}</b>
              </button>
            ))}
          </div>
        </section>
      </div>
    );
  }

  function renderClosing() {
    return (
      <div className="closing-grid animate-in">
        {[
          { title: "Cloture partielle", icon: "lock" as IconName, detail: "Anciennes lignes en lecture seule, nouvelles ecritures autorisees.", tone: "info" as const },
          { title: "Cloture totale", icon: "shield" as IconName, detail: "Periode verrouillee pour ajout, modification et suppression.", tone: "warning" as const },
          { title: "Nouvel exercice", icon: "calendar" as IconName, detail: "Creation avec report a nouveau par defaut sur comptes 1 a 5.", tone: "success" as const },
        ].map((item) => (
          <section className="panel action-panel" key={item.title}>
            <Icon name={item.icon} size={28} />
            <h2>{item.title}</h2>
            <p>{item.detail}</p>
            <StatusPill tone={item.tone}>{selectedExerciseInfo.label}</StatusPill>
            <button className="primary-button full" onClick={() => applyClosing(item.title)} type="button">
              <Icon name="check" />
              Executer
            </button>
          </section>
        ))}
      </div>
    );
  }

  function renderAssets() {
    return (
      <div className="standalone-layout animate-in">
        <StandaloneHero
          icon="asset"
          title="Immobilisations standalone"
          status="Module separable"
          subtitle="Types par compte, affectations, schemas d'ecritures, plans d'amortissement et sorties."
        />
        <div className="standalone-grid">
          <section className="panel">
            <PanelTitle icon="settings" title="Configuration" />
            <div className="config-chips">
              {["Type par compte", "Affectations", "Acquisition", "Amortissement", "Sortie", "Calcul mensuel"].map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <div className="asset-meter">
              <strong>{money(assetRows.reduce((sum, item) => sum + item.value, 0))}</strong>
              <span>Valeur d'acquisition</span>
            </div>
          </section>
          <section className="wide-panel">
            <PanelTitle icon="asset" title="Fiches d'immobilisation" action={<button className="ghost-button" onClick={() => openCreateModal("assets")} type="button"><Icon name="plus" />Nouvelle fiche</button>} />
            <DataTable
              rows={assetRows}
              search={search}
              columns={[
                { key: "code", label: "Code", render: (row) => <strong>{row.code}</strong> },
                { key: "label", label: "Intitule", render: (row) => row.label },
                { key: "type", label: "Type", render: (row) => row.type },
                { key: "supplier", label: "Fournisseur", render: (row) => row.supplier ?? "-" },
                { key: "date", label: "Acquisition", render: (row) => row.acquisitionDate },
                { key: "quantity", label: "Nombre", align: "right", render: (row) => row.quantity ?? 1 },
                { key: "assignment", label: "Affectation", render: (row) => row.assignment ?? "-" },
                { key: "account", label: "Compte", render: (row) => row.account ?? "218300" },
                { key: "years", label: "Duree", render: (row) => `${row.amortizationYears ?? 4} an(s)` },
                { key: "calcType", label: "Calcul", render: (row) => row.calcType ?? "Mensuel" },
                { key: "value", label: "Valeur", align: "right", render: (row) => money(row.value) },
                { key: "amort", label: "Amorti", render: (row) => <ProgressBar value={row.amortization} max={100} /> },
                { key: "status", label: "Statut", render: (row) => <StatusPill tone="success">{row.status}</StatusPill> },
                { key: "actions", label: "Actions", align: "center", render: (row) => rowActions("assets", row, <>
                  <button className="table-action" onClick={() => pushToast(`Plan d'amortissement calcule pour ${row.code}.`, "success")} title="Calculer" type="button"><Icon name="chart" /></button>
                  <button className="table-action" onClick={() => pushToast(`Ecriture d'amortissement generee pour ${row.code}.`, "success")} title="Generer ecriture" type="button"><Icon name="journal" /></button>
                  <button className="table-action danger" onClick={() => pushToast(`Sortie d'immobilisation preparee pour ${row.code}.`, "warning")} title="Sortie" type="button"><Icon name="trash" /></button>
                </>) },
              ]}
            />
          </section>
        </div>
      </div>
    );
  }

  function renderReports() {
    const reports = ["Balance", "Grand livre", "Bilan", "Resultat", "Flux tresorerie"];
    return (
      <div className="reports-layout animate-in">
        <section className="panel report-switcher">
          <PanelTitle icon="file" title="Edition" />
          <div className="segmented">
            {reports.map((report) => (
              <button className={activeReport === report ? "active" : ""} key={report} onClick={() => setActiveReport(report)} type="button">
                {report}
              </button>
            ))}
          </div>
          <div className="form-grid one">
            <label>
              Periode
              <input defaultValue="01/01/2026 - 30/04/2026" />
            </label>
            <label>
              Type de compte
              <select defaultValue="General">
                <option>General</option>
                <option>Tiers</option>
                <option>Analytique</option>
              </select>
            </label>
          </div>
          <button className="primary-button full" onClick={() => pushToast(`${activeReport} mock genere au format apercu.`, "success")} type="button">
            <Icon name="file" />
            Generer
          </button>
        </section>
        <section className="wide-panel">
          <PanelTitle icon="chart" title={activeReport} action={<StatusPill tone="info">Mode apercu</StatusPill>} />
          {activeReport === "Grand livre" ? (
            <DataTable
              rows={entryRows}
              search={search}
              columns={[
                { key: "journal", label: "Code journal", render: (row) => row.journal },
                { key: "date", label: "Date", render: (row) => row.date },
                { key: "piece", label: "N piece", render: (row) => row.piece },
                { key: "reference", label: "Reference", render: (row) => row.reference ?? row.piece },
                { key: "invoice", label: "N facture", render: (row) => row.invoice ?? "-" },
                { key: "account", label: "Compte general", render: (row) => row.account },
                { key: "third", label: "Compte tiers", render: (row) => row.thirdParty },
                { key: "analytic", label: "Compte analytique", render: (row) => row.analytic },
                { key: "label", label: "Libelle ecriture", render: (row) => row.label },
                { key: "debit", label: "Debit", align: "right", render: (row) => money(row.debit) },
                { key: "credit", label: "Credit", align: "right", render: (row) => money(row.credit) },
              ]}
            />
          ) : activeReport === "Balance" ? (
            <DataTable
              rows={reportRows}
              search={search}
              columns={[
                { key: "account", label: "Numero de compte", render: (row) => <strong>{row.account}</strong> },
                { key: "label", label: "Intitule", render: (row) => row.label },
                { key: "debit", label: "Total mouvements debit", align: "right", render: (row) => money(row.debit) },
                { key: "credit", label: "Total mouvements credit", align: "right", render: (row) => money(row.credit) },
                { key: "soldeDebit", label: "Solde debiteur", align: "right", render: (row) => money(row.soldeDebit) },
                { key: "soldeCredit", label: "Solde crediteur", align: "right", render: (row) => money(row.soldeCredit) },
              ]}
            />
          ) : (
            <DataTable
              rows={[
                { id: "m1", section: "Rubrique detaillee", label: "Tresorerie active", account: "512100", total: 43450000 },
                { id: "m2", section: "Rubrique detaillee", label: "Creances clients", account: "411100", total: 24700000 },
                { id: "m3", section: "Rubrique totale", label: activeReport, account: "Modele preetabli", total: 68150000 },
              ]}
              search={search}
              columns={[
                { key: "section", label: "Rubrique", render: (row) => row.section },
                { key: "label", label: "Intitule", render: (row) => row.label },
                { key: "account", label: "Compte rattache", render: (row) => row.account },
                { key: "total", label: "Montant", align: "right", render: (row) => money(row.total) },
              ]}
            />
          )}
        </section>
      </div>
    );
  }

  function renderChat() {
    const normalizedChatSearch = chatSearch.trim().toLowerCase();
    const activeThread = chatThreads.find((thread) => thread.id === activeChatThread) ?? chatThreads[0] ?? initialChatThreads[0];
    const activeMessages = messages.filter((message) => message.threadId === activeThread.id);
    const filteredThreads = chatThreads.filter((thread) => {
      const haystack = `${thread.name} ${thread.subtitle} ${thread.members.join(" ")}`.toLowerCase();
      return !normalizedChatSearch || haystack.includes(normalizedChatSearch);
    });
    const channelThreads = filteredThreads.filter((thread) => thread.kind === "channel");
    const directThreads = filteredThreads.filter((thread) => thread.kind === "direct");
    const filteredContacts = chatDirectory.filter((user) => {
      const haystack = `${user.name} ${user.role} ${user.presence}`.toLowerCase();
      return !normalizedChatSearch || haystack.includes(normalizedChatSearch);
    });
    const memberBadges = activeThread.members.slice(0, 5);
    const latestMessage = activeMessages[activeMessages.length - 1];

    return (
      <div className="chat-page teams-page animate-in">
        <section className="teams-shell" aria-label="Tchat collaboratif">
          <aside className="teams-rail" aria-label="Navigation tchat">
            <button className="active" title="Tchat" type="button">
              <Icon name="message" />
            </button>
            <button title="Equipes" type="button">
              <Icon name="users" />
            </button>
            <button title="Fichiers" type="button">
              <Icon name="file" />
            </button>
            <button title="Notifications" type="button">
              <Icon name="bell" />
            </button>
          </aside>

          <aside className="teams-list">
            <div className="teams-list-title">
              <div>
                <span className="eyebrow">SoftCOMPTA</span>
                <h2>Tchat</h2>
              </div>
              <StatusPill tone="success">Teams-like</StatusPill>
            </div>

            <label className="teams-search">
              <Icon name="search" />
              <input
                value={chatSearch}
                onChange={(event) => setChatSearch(event.target.value)}
                placeholder="Rechercher canal ou utilisateur"
              />
            </label>

            <form className="channel-form" onSubmit={createChatChannel}>
              <input value={newChannelName} onChange={(event) => setNewChannelName(event.target.value)} placeholder="Nouveau canal" />
              <button className="icon-button" title="Creer un canal" type="submit">
                <Icon name="plus" />
              </button>
            </form>

            <div className="teams-section">
              <div className="teams-section-title">
                <span>Canaux</span>
                <b>{channelThreads.length}</b>
              </div>
              {channelThreads.map((thread) => (
                <button
                  className={cx("teams-thread", activeThread.id === thread.id && "active")}
                  key={thread.id}
                  onClick={() => setActiveChatThread(thread.id)}
                  type="button"
                >
                  <span className="thread-avatar channel">#</span>
                  <span className="thread-copy">
                    <strong>{thread.name}</strong>
                    <small>{thread.subtitle}</small>
                  </span>
                  {thread.unread > 0 && <b className="thread-unread">{thread.unread}</b>}
                </button>
              ))}
            </div>

            <div className="teams-section">
              <div className="teams-section-title">
                <span>Messages directs</span>
                <b>{directThreads.length}</b>
              </div>
              {directThreads.map((thread) => (
                <button
                  className={cx("teams-thread", activeThread.id === thread.id && "active")}
                  key={thread.id}
                  onClick={() => setActiveChatThread(thread.id)}
                  type="button"
                >
                  <span className="thread-avatar">{initialsFromName(thread.name)}</span>
                  <span className="thread-copy">
                    <strong>{thread.name}</strong>
                    <small>{thread.subtitle}</small>
                  </span>
                  {thread.unread > 0 && <b className="thread-unread">{thread.unread}</b>}
                </button>
              ))}
            </div>
          </aside>

          <main className="teams-conversation">
            <div className="teams-chat-header">
              <div className="thread-title-block">
                <span className={cx("thread-avatar large", activeThread.kind === "channel" && "channel")}>
                  {activeThread.kind === "channel" ? "#" : initialsFromName(activeThread.name)}
                </span>
                <div>
                  <span className="eyebrow">{activeThread.kind === "channel" ? "Canal" : "Discussion directe"}</span>
                  <h2>{activeThread.name}</h2>
                  <p>{activeThread.subtitle}</p>
                </div>
              </div>
              <div className="avatar-stack" aria-label="Membres de la conversation">
                {memberBadges.map((member) => (
                  <span key={member} title={member}>
                    {initialsFromName(member)}
                  </span>
                ))}
              </div>
            </div>

            <div className="teams-tabs" role="tablist" aria-label="Sections du tchat">
              <button className="active" type="button">
                Publications
              </button>
              <button type="button">Fichiers</button>
              <button type="button">Notes</button>
            </div>

            <div className="teams-message-feed" aria-label="Historique de discussion">
              {activeMessages.length === 0 ? (
                <div className="teams-empty">
                  <Icon name="message" size={28} />
                  <strong>Aucun message pour le moment</strong>
                  <span>Envoyez le premier message pour initialiser l'historique.</span>
                </div>
              ) : (
                activeMessages.map((message) => (
                  <article className={cx("teams-message", message.author === "Vous" && "mine")} key={message.id}>
                    <span className="message-avatar">{initialsFromName(message.author)}</span>
                    <div className="message-bubble">
                      <div className="message-meta">
                        <strong>{message.author}</strong>
                        <span>
                          {message.date} - {message.time}
                        </span>
                      </div>
                      <p>{message.body}</p>
                    </div>
                  </article>
                ))
              )}
            </div>

            <form className="teams-composer" onSubmit={handleChatSubmit}>
              <input
                value={chatDraft}
                onChange={(event) => setChatDraft(event.target.value)}
                placeholder={`Message a ${activeThread.name}`}
              />
              <button className="primary-button" type="submit">
                <Icon name="message" />
                Envoyer
              </button>
            </form>
          </main>

          <aside className="teams-info">
            <section className="teams-card">
              <h3>Historique</h3>
              <div className="history-metric">
                <strong>{activeMessages.length}</strong>
                <span>messages conserves</span>
              </div>
              <p>
                Cree le {activeThread.createdAt} par {activeThread.createdBy}. Derniere activite :{" "}
                {latestMessage ? `${latestMessage.date} a ${latestMessage.time}` : activeThread.lastActivity}.
              </p>
            </section>

            <section className="teams-card">
              <h3>Participants</h3>
              <div className="participant-list">
                {activeThread.members.map((member) => {
                  const user = chatDirectory.find((item) => item.name === member);
                  return (
                    <button key={member} onClick={() => user && openDirectConversation(user)} type="button">
                      <span className="thread-avatar">{user?.initials ?? initialsFromName(member)}</span>
                      <span>
                        <strong>{member}</strong>
                        <small>{user?.presence ?? "Session active"}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="teams-card">
              <h3>Selection utilisateur</h3>
              <div className="participant-list compact">
                {filteredContacts.map((user) => (
                  <button key={user.id} onClick={() => openDirectConversation(user)} type="button">
                    <span className={cx("presence-dot", user.presence === "Occupe" && "busy", user.presence === "Hors ligne" && "offline")} />
                    <span>
                      <strong>{user.name}</strong>
                      <small>{user.role}</small>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </aside>
        </section>
      </div>
    );
  }

  function ConfigPanel({
    icon,
    summary,
    toolbarContext,
    children,
  }: {
    icon: IconName;
    summary: string;
    toolbarContext: ModuleId;
    children: ReactNode;
  }) {
    return (
      <div className="config-layout animate-in">
        <section className="module-summary">
          <div>
            <Icon name={icon} size={28} />
            <h2>{moduleTitles[toolbarContext]}</h2>
            <p>{summary}</p>
          </div>
          <div className="summary-actions">
            <button className="secondary-button" onClick={() => importMock(toolbarContext)} type="button">
              <Icon name="upload" />
              Importer
            </button>
            <button className="primary-button" onClick={() => openCreateModal(toolbarContext)} type="button">
              <Icon name="plus" />
              Creer
            </button>
          </div>
        </section>
        <section className="wide-panel">
          <PanelTitle
            icon="filter"
            title="Liste"
            action={
              <label className="table-search">
                <Icon name="search" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Rechercher" />
              </label>
            }
          />
          {children}
        </section>
      </div>
    );
  }
}

function InfoBox({ icon, label, value, detail, tone }: { icon: IconName; label: string; value: string; detail: string; tone: "teal" | "ruby" | "amber" | "green" }) {
  return (
    <section className={cx("info-box", tone)}>
      <div>
        <Icon name={icon} />
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </section>
  );
}

function PanelTitle({ icon, title, action }: { icon: IconName; title: string; action?: ReactNode }) {
  return (
    <div className="panel-title">
      <div>
        <Icon name={icon} />
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}

function StatusPill({ children, tone }: { children: ReactNode; tone: "success" | "info" | "warning" }) {
  return <span className={cx("status-pill", tone)}>{children}</span>;
}

function CheckCell({ active }: { active: boolean }) {
  return (
    <span className={cx("check-cell", active && "active")}>
      <Icon name={active ? "check" : "close"} size={14} />
    </span>
  );
}

function DataTable<T extends { id: string }>({ rows, columns, search }: { rows: T[]; columns: TableColumn<T>[]; search: string }) {
  const allColumnKeys = useMemo(() => columns.map((column) => column.key), [columns]);
  const columnsSignature = allColumnKeys.join("|");
  const [visibleKeys, setVisibleKeys] = useState<string[]>(allColumnKeys);
  const normalizedSearch = search.trim().toLowerCase();
  const filteredRows = normalizedSearch
    ? rows.filter((row) => JSON.stringify(row).toLowerCase().includes(normalizedSearch))
    : rows;
  const visibleColumns = columns.filter((column) => visibleKeys.includes(column.key));

  useEffect(() => {
    setVisibleKeys((current) => {
      const next = current.filter((key) => allColumnKeys.includes(key));
      const missing = allColumnKeys.filter((key) => !next.includes(key));
      const merged = [...next, ...missing];
      return merged.join("|") === current.join("|") ? current : merged;
    });
  }, [columnsSignature]);

  function toggleColumn(key: string) {
    setVisibleKeys((current) => {
      if (current.includes(key)) {
        return current.length === 1 ? current : current.filter((item) => item !== key);
      }
      return [...current, key];
    });
  }

  return (
    <div className="table-wrap">
      <div className="column-toolbar">
        <span>{filteredRows.length} ligne(s)</span>
        <details>
          <summary>
            <Icon name="settings" />
            Colonnes
          </summary>
          <div className="column-menu">
            {columns.map((column) => (
              <label key={column.key}>
                <input checked={visibleKeys.includes(column.key)} onChange={() => toggleColumn(column.key)} type="checkbox" />
                <span>{column.label}</span>
              </label>
            ))}
          </div>
        </details>
      </div>
      <table>
        <thead>
          <tr>
            {visibleColumns.map((column) => (
              <th className={column.align ? `align-${column.align}` : undefined} key={column.key}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filteredRows.map((row) => (
            <tr key={row.id}>
              {visibleColumns.map((column) => (
                <td className={column.align ? `align-${column.align}` : undefined} key={column.key}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {filteredRows.length === 0 && <div className="empty-state">Aucun resultat</div>}
    </div>
  );
}

function ProgressBar({ value, max }: { value: number; max: number }) {
  const percentage = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="progress" aria-label={`${percentage}%`}>
      <span style={{ width: `${percentage}%` }} />
    </div>
  );
}

function ProgressRow({ label, value, max, detail }: { label: string; value: number; max: number; detail?: string }) {
  const percentage = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="progress-row">
      <div>
        <strong>{label}</strong>
        <span>{detail ?? `${money(value)} / ${money(max)}`}</span>
      </div>
      <ProgressBar value={value} max={max} />
      <b>{percentage}%</b>
    </div>
  );
}

function TimelineItem({ time, title, detail }: { time: string; title: string; detail: string }) {
  return (
    <div className="timeline-item">
      <span>{time}</span>
      <div>
        <strong>{title}</strong>
        <p>{detail}</p>
      </div>
    </div>
  );
}

function StandaloneHero({ icon, title, subtitle, status }: { icon: IconName; title: string; subtitle: string; status: string }) {
  return (
    <section className="standalone-hero">
      <div>
        <Icon name={icon} size={34} />
        <div>
          <span className="eyebrow">Module independant</span>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      <StatusPill tone="success">{status}</StatusPill>
    </section>
  );
}
