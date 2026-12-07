export type ProductCategory = 'sweets' | 'savouries' | 'podis' | 'gifts';

export type FoodVisualType =
  | 'laddu-gold'
  | 'laddu-boondi'
  | 'laddu-dryfruit'
  | 'laddu-sesame'
  | 'laddu-murmura'
  | 'laddu-ragi'
  | 'square-sweet'
  | 'chikki'
  | 'kaja'
  | 'gavvalu'
  | 'rose-cookie'
  | 'diamond-sweet'
  | 'chalimidi'
  | 'ariselu'
  | 'sunnundalu'
  | 'muruku-spiral'
  | 'muruku-ribbon'
  | 'chegodilu'
  | 'chekkalu'
  | 'namakpara'
  | 'mixture'
  | 'karaboondhi'
  | 'podi-red'
  | 'podi-gold'
  | 'podi-green'
  | 'podi-dark'
  | 'gift-box';

export interface PackPriceOption {
  label: string;
  priceInr: number | null;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  shortDescription: string;
  description: string;
  images: string[];
  visualType: FoodVisualType;
  accentHex: string;
  priceInr: number | null;
  packSizes: PackPriceOption[];
  stock: number | null;
  ingredients: string | null;
  allergens: string | null;
  shelfLife: string | null;
  storageInstructions: string | null;
  isAvailable: boolean;
  featured: boolean;
  isGiftConcept?: boolean;
}

export interface CartItem {
  uid: string;
  productId: string;
  name: string;
  slug: string;
  category: ProductCategory;
  image: string;
  visualType: FoodVisualType;
  accentHex: string;
  packSize: string;
  priceInr: number | null;
  quantity: number;
  customBoxDetails?: {
    boxDesign: string;
    contents: { name: string; quantity: number }[];
    personalMessage?: string;
  };
}

export interface BrandCommitment {
  id: string;
  title: string;
  subtitle: string;
  editableNote: string;
}

export interface CustomerReview {
  id: string;
  customerName: string;
  reviewText: string;
  productPurchased: string;
  rating: number;
  reviewDate: string;
  approved: boolean;
}

export interface ContactEnquiry {
  id: string;
  fullName: string;
  phoneNumber: string;
  emailAddress: string;
  enquiryType: string;
  message: string;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string;
  shippingAddress: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: CartItem[];
  subtotalInr: number | null;
  discountCode?: string | null;
  discountAmountInr: number;
  shippingInr: number;
  totalInr: number | null;
  paymentMethod: 'razorpay' | 'enquiry';
  paymentStatus: 'pending_verification' | 'paid' | 'enquiry_submitted';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  savedAddress?: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
}

export interface PromoBanner {
  id: string;
  text: string;
  active: boolean;
}
