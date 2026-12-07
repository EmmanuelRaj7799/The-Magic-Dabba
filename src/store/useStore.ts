import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  BRAND_IMAGES,
  INITIAL_BANNERS,
  INITIAL_COMMITMENTS,
  SEED_PRODUCTS,
} from '../data/catalogSeed';
import type {
  BrandCommitment,
  CartItem,
  CustomerReview,
  CustomerUser,
  OrderRecord,
  Product,
  PromoBanner,
} from '../types/commerce';

export interface ToastNotice {
  id: string;
  title: string;
  subtitle?: string;
}

interface StoreState {
  // Catalog & server-synced state
  products: Product[];
  commitments: BrandCommitment[];
  banners: PromoBanner[];
  reviews: CustomerReview[];
  razorpayConfigured: boolean;
  catalogLoaded: boolean;

  // Cart & UI drawers
  cart: CartItem[];
  wishlistIds: string[];
  isCartOpen: boolean;
  isSearchOpen: boolean;
  discountCode: string;
  discountPercent: number;
  toasts: ToastNotice[];
  flyingDot: { x: number; y: number; image: string } | null;

  // Auth tokens kept strictly in memory (never localStorage)
  customerToken: string | null;
  customerUser: CustomerUser | null;
  adminToken: string | null;

  // Local guest order history for immediate UX continuity
  localOrders: OrderRecord[];

  // Actions
  fetchCatalog: () => Promise<void>;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  addToCart: (
    product: Product,
    packSize: string,
    quantity: number,
    priceInr: number | null,
    originRect?: { left: number; top: number; width: number; height: number },
    customBoxDetails?: CartItem['customBoxDetails']
  ) => void;
  updateCartQuantity: (uid: string, quantity: number) => void;
  removeFromCart: (uid: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  setDiscount: (code: string, percent: number) => void;
  pushToast: (title: string, subtitle?: string) => void;
  dismissToast: (id: string) => void;
  setCustomerAuth: (token: string | null, user: CustomerUser | null) => void;
  setAdminToken: (token: string | null) => void;
  addLocalOrder: (order: OrderRecord) => void;
  updateProductInState: (product: Product) => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      products: SEED_PRODUCTS,
      commitments: INITIAL_COMMITMENTS,
      banners: INITIAL_BANNERS,
      reviews: [],
      razorpayConfigured: false,
      catalogLoaded: false,

      cart: [],
      wishlistIds: [],
      isCartOpen: false,
      isSearchOpen: false,
      discountCode: '',
      discountPercent: 0,
      toasts: [],
      flyingDot: null,

      customerToken: null,
      customerUser: null,
      adminToken: null,
      localOrders: [],

      fetchCatalog: async () => {
        try {
          const res = await fetch('/api/catalog');
          if (!res.ok) return;
          const data = await res.json();
          set({
            products: Array.isArray(data.products) ? data.products : SEED_PRODUCTS,
            commitments: Array.isArray(data.commitments) ? data.commitments : INITIAL_COMMITMENTS,
            banners: Array.isArray(data.banners) ? data.banners : INITIAL_BANNERS,
            reviews: Array.isArray(data.reviews) ? data.reviews : [],
            razorpayConfigured: Boolean(data.razorpayConfigured),
            catalogLoaded: true,
          });
        } catch {
          set({ catalogLoaded: true });
        }
      },

      setCartOpen: (open) => set({ isCartOpen: open }),
      setSearchOpen: (open) => set({ isSearchOpen: open }),

      addToCart: (product, packSize, quantity, priceInr, originRect, customBoxDetails) => {
        const uid = customBoxDetails
          ? `${product.id}__custom__${Date.now()}`
          : `${product.id}__${packSize}`;

        const current = get().cart;
        const existingIdx = customBoxDetails
          ? -1
          : current.findIndex((c) => c.uid === uid);

        let nextCart: CartItem[];
        if (existingIdx >= 0) {
          nextCart = current.map((item, idx) =>
            idx === existingIdx
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        } else {
          nextCart = [
            ...current,
            {
              uid,
              productId: product.id,
              name: product.name,
              slug: product.slug,
              category: product.category,
              image: product.images[0] || BRAND_IMAGES.sweets,
              visualType: product.visualType,
              accentHex: product.accentHex,
              packSize,
              priceInr,
              quantity,
              customBoxDetails,
            },
          ];
        }

        if (originRect) {
          set({
            flyingDot: {
              x: originRect.left + originRect.width / 2,
              y: originRect.top + originRect.height / 2,
              image: product.images[0] || BRAND_IMAGES.sweets,
            },
          });
          window.setTimeout(() => set({ flyingDot: null }), 650);
        }

        set({ cart: nextCart });
        get().pushToast(
          `${product.name} added to your Dabba`,
          `${quantity} × ${packSize}`
        );
      },

      updateCartQuantity: (uid, quantity) => {
        if (quantity <= 0) {
          set({ cart: get().cart.filter((c) => c.uid !== uid) });
          return;
        }
        set({
          cart: get().cart.map((c) => (c.uid === uid ? { ...c, quantity } : c)),
        });
      },

      removeFromCart: (uid) => {
        set({ cart: get().cart.filter((c) => c.uid !== uid) });
      },

      clearCart: () => set({ cart: [], discountCode: '', discountPercent: 0 }),

      toggleWishlist: (productId) => {
        const list = get().wishlistIds;
        const exists = list.includes(productId);
        const next = exists ? list.filter((id) => id !== productId) : [...list, productId];
        set({ wishlistIds: next });
        const product = get().products.find((p) => p.id === productId);
        if (product) {
          get().pushToast(
            exists ? `Removed ${product.name} from Wishlist` : `Saved ${product.name} to Wishlist`
          );
        }
      },

      setDiscount: (code, percent) => set({ discountCode: code, discountPercent: percent }),

      pushToast: (title, subtitle) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set({ toasts: [...get().toasts.slice(-2), { id, title, subtitle }] });
        window.setTimeout(() => get().dismissToast(id), 3200);
      },

      dismissToast: (id) => {
        set({ toasts: get().toasts.filter((t) => t.id !== id) });
      },

      setCustomerAuth: (token, user) => set({ customerToken: token, customerUser: user }),
      setAdminToken: (token) => set({ adminToken: token }),
      addLocalOrder: (order) => set({ localOrders: [order, ...get().localOrders] }),
      updateProductInState: (product) =>
        set({
          products: get().products.map((p) => (p.id === product.id ? product : p)),
        }),
    }),
    {
      name: 'magic-dabba-store-v1',
      // Security: Never persist auth tokens in localStorage; persist only non-sensitive cart/wishlist/orders.
      partialize: (state) => ({
        cart: state.cart,
        wishlistIds: state.wishlistIds,
        discountCode: state.discountCode,
        discountPercent: state.discountPercent,
        localOrders: state.localOrders,
      }),
    }
  )
);
