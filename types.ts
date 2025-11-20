export enum ViewState {
  ONBOARDING = 'ONBOARDING',
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  HOME = 'HOME',
  SCAN = 'SCAN',
  RESULTS = 'RESULTS',
  AR_TRY_ON = 'AR_TRY_ON',
  CHAT = 'CHAT',
  ADMIN = 'ADMIN',
  CART = 'CART',
  CHECKOUT = 'CHECKOUT',
  HAND_PROFILE = 'HAND_PROFILE',
  MATCH_RING = 'MATCH_RING',
  MATCH_OUTFIT = 'MATCH_OUTFIT',
  ORDER_SUCCESS = 'ORDER_SUCCESS'
}

export type Language = 'en' | 'ar';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // strictly for demo simulation
  handProfile?: HandProfile;
  orders: Order[];
  cart: CartItem[];
}

export interface Product {
  id: string;
  name: string;
  nameAr?: string;
  price: number;
  image: string;
  category: 'Ring' | 'Necklace' | 'Bracelet';
  material: 'Silver 925' | 'Stainless Steel';
  description: string;
  descriptionAr?: string;
  tags: string[];
}

export interface AnalysisResult {
  estimatedSizeUS: number;
  skinTone: 'Fair' | 'Medium' | 'Dark' | 'Olive';
  fingerShape: 'Slender' | 'Average' | 'Thick';
  nailShape?: 'Rounded' | 'Square' | 'Almond' | 'Stiletto';
  confidence: number;
  recommendationReasoning: string;
}

export interface HandProfile extends AnalysisResult {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  handImageBase64: string;
  createdAt: number;
}

export interface CartItem extends Product {
  size: number;
  quantity: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isProductRecommendation?: boolean;
  productId?: string;
}

export interface CheckoutDetails {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  paymentMethod: 'Cash' | 'Fawry' | 'Vodafone Cash' | 'Card';
  notes: string;
  selectedSize: number;
}

export interface Order {
  id: string;
  details: CheckoutDetails;
  items: CartItem[];
  totalAmount: number;
  depositAmount: number;
  date: string;
  status: 'Pending' | 'Confirmed';
}