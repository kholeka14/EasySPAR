export type Language = "en" | "zu"; // English & isiZulu

export type TextSize = "normal" | "large" | "xl";

export type ThemeMode = "light" | "high-contrast-light" | "high-contrast-dark";

export interface Product {
  id: string;
  name: {
    en: string;
    zu: string;
  };
  category: string;
  price: number;
  originalPrice?: number; // for specials
  image: string;
  description: {
    en: string;
    zu: string;
  };
  voiceText: {
    en: string;
    zu: string;
  };
  isSpecial: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface SPARStore {
  id: string;
  name: string;
  address: string;
  phone: string;
  distance: string;
  isParticipating: boolean;
}

export interface Order {
  id: string;
  date: string;
  items: {
    productId: string;
    name: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  status: "Ordered" | "On its way" | "Delivered" | "Cancelled";
  deliveryType: "delivery" | "collect" | "call-confirm";
  paymentMethod: "card" | "snapscan" | "zapper" | "eft" | "cod";
}

export interface FamilyProfile {
  elderName: string;
  helperName: string;
  helperPhone: string;
  emergencyPhone: string;
  address: string;
  notes: string;
}

// Translations interface for accessibility & easy toggling
export interface TranslationKeys {
  appName: string;
  tagline: string;
  orderGroceries: string;
  callToOrder: string;
  repeatOrder: string;
  specials: string;
  familyHelper: string;
  emergencyHelp: string;
  voiceOrder: string;
  voiceOrderDesc: string;
  categories: string;
  cart: string;
  checkout: string;
  addCart: string;
  items: string;
  total: string;
  delivery: string;
  collect: string;
  confirmByCall: string;
  paymentMethod: string;
  backHome: string;
  gogoMode: string;
  fontSize: string;
  theme: string;
  vibrationText: string;
  emergencyOptions: string;
  callFamily: string;
  callStore: string;
  callSupport: string;
  nearestStore: string;
  findingStore: string;
  tapToSpeak: string;
  speakListening: string;
  speakPrompt: string;
  speakSuccess: string;
  speakZuluPrompt: string;
  cashOnDelivery: string;
  familyHelperTitle: string;
  helperConnected: string;
  remoteShoppingList: string;
  addToCart: string;
  addedSuccess: string;
  orderSuccess: string;
  orderPlacedDesc: string;
  viewHistory: string;
}
