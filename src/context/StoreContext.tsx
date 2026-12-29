"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { Product } from "@/lib/catalog";
import type { DynamicStoreConfig } from "@/lib/store-db";
import { computeBrandTheme } from "@/lib/theme";

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  originalPrice: number;
  color: string;
  size: string;
  quantity: number;
  freeShipping: boolean;
}

export interface SavedLocation {
  cep: string;
  city: string;
  state: string;
  street?: string;
  neighborhood?: string;
  mode: "casa" | "retirada";
}

interface ToastMessage {
  id: number;
  text: string;
  type?: "success" | "info" | "error";
}

interface StoreContextValue {
  config: DynamicStoreConfig;
  products: Product[];
  refreshStore: () => Promise<void>;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, opts?: { color?: string; size?: string; quantity?: number; openDrawer?: boolean }) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  location: SavedLocation | null;
  setLocation: (loc: SavedLocation | null) => void;
  cepModalOpen: boolean;
  setCepModalOpen: (open: boolean) => void;
  appliedCoupon: string;
  setAppliedCoupon: (code: string) => void;
  showToast: (text: string, type?: "success" | "info" | "error") => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({
  initialConfig,
  initialProducts,
  children,
}: {
  initialConfig: DynamicStoreConfig;
  initialProducts: Product[];
  children: React.ReactNode;
}) {
  const [config, setConfig] = useState<DynamicStoreConfig>(initialConfig);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [location, setLocationState] = useState<SavedLocation | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cepModalOpen, setCepModalOpen] = useState(false);
  const [appliedCoupon, setAppliedCouponState] = useState("");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted state from localStorage
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("ciranda_cart_v1");
      if (savedCart) setCart(JSON.parse(savedCart));
      const savedWish = localStorage.getItem("ciranda_wishlist_v1");
      if (savedWish) setWishlist(JSON.parse(savedWish));
      const savedLoc = localStorage.getItem("ciranda_location_v1");
      if (savedLoc) setLocationState(JSON.parse(savedLoc));
      const savedCoupon = localStorage.getItem("ciranda_coupon_v1");
      if (savedCoupon) setAppliedCouponState(savedCoupon);
    } catch {
      // ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("ciranda_cart_v1", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("ciranda_wishlist_v1", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  // Apply dynamic brand theme CSS variables live with auto-contrast ink
  useEffect(() => {
    if (typeof document !== "undefined" && config.primaryColor) {
      const vars = computeBrandTheme(config.primaryColor, config.primaryColorDark);
      for (const [k, v] of Object.entries(vars)) {
        document.documentElement.style.setProperty(k, v);
      }
    }
  }, [config.primaryColor, config.primaryColorDark]);

  const showToast = useCallback((text: string, type: "success" | "info" | "error" = "success") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      const [cfgRes, prodRes] = await Promise.all([
        fetch("/api/admin/config", { cache: "no-store" }),
        fetch("/api/admin/products", { cache: "no-store" }),
      ]);
      if (cfgRes.ok) {
        const d = await cfgRes.json();
        if (d.config) setConfig(d.config);
      }
      if (prodRes.ok) {
        const d = await prodRes.json();
        if (Array.isArray(d.products)) setProducts(d.products);
      }
    } catch {
      // ignore
    }
  }, []);

  const setLocation = useCallback((loc: SavedLocation | null) => {
    setLocationState(loc);
    try {
      if (loc) localStorage.setItem("ciranda_location_v1", JSON.stringify(loc));
      else localStorage.removeItem("ciranda_location_v1");
    } catch {
      // ignore
    }
  }, []);

  const setAppliedCoupon = useCallback((code: string) => {
    const clean = code.trim().toUpperCase();
    setAppliedCouponState(clean);
    try {
      if (clean) localStorage.setItem("ciranda_coupon_v1", clean);
      else localStorage.removeItem("ciranda_coupon_v1");
    } catch {
      // ignore
    }
  }, []);

  const addToCart = useCallback(
    (
      product: Product,
      opts?: { color?: string; size?: string; quantity?: number; openDrawer?: boolean }
    ) => {
      const color = opts?.color || product.colors[0]?.name || "Padrão";
      const size =
        opts?.size ||
        product.sizes.find((s) => s.inStock)?.label ||
        product.sizes[0]?.label ||
        "Único";
      const quantity = Math.max(1, opts?.quantity || 1);
      const key = `${product.id}__${color}__${size}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: product.image,
            price: product.price,
            originalPrice: product.originalPrice,
            color,
            size,
            quantity,
            freeShipping: product.freeShipping,
          },
        ];
      });

      if (opts?.openDrawer !== false) {
        setCartOpen(true);
      }
      showToast(`Adicionado ao carrinho: ${product.name}`, "success");
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: Math.min(20, quantity) } : item))
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(
          exists ? "Removido dos seus favoritos" : "Salvo nos seus favoritos!",
          "info"
        );
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal =
    Math.round(cart.reduce((acc, item) => acc + item.price * item.quantity, 0) * 100) / 100;

  return (
    <StoreContext.Provider
      value={{
        config,
        products,
        refreshStore,
        cart,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        wishlist,
        toggleWishlist,
        isWishlisted,
        location,
        setLocation,
        cepModalOpen,
        setCepModalOpen,
        appliedCoupon,
        setAppliedCoupon,
        showToast,
      }}
    >
      {children}
      {/* Floating Toast Feedback */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-xl transition-all ${
                t.type === "error"
                  ? "bg-red-700"
                  : t.type === "info"
                    ? "bg-zinc-900"
                    : "bg-emerald-700"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-white/90" />
              <span>{t.text}</span>
            </div>
          ))}
        </div>
      )}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
