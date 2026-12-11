
"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";
import { useSession } from "next-auth/react";

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  isOpen: boolean;
  toggleCart: () => void;
  isReady: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const GUEST_CART_KEY = "cart_guest";
const LEGACY_CART_KEY = "cart";

function readCartFromStorage(key: string): CartItem[] {
  try {
    const saved = localStorage.getItem(key);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CartProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: session, status } = useSession();

  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  const prevAuthUserRef = useRef<string | null>(null);

  const authUserId =
    status === "authenticated"
      ? String(
          (session?.user as any)?.id ||
          session?.user?.email ||
          ""
        ) || null
      : null;

  const storageKey =
    status === "loading"
      ? null
      : authUserId
      ? `cart_${authUserId}`
      : GUEST_CART_KEY;

  const isReady =
    storageKey !== null && loadedKey === storageKey;

  // Load the cart belonging to the current session.
  useEffect(() => {
    if (!storageKey) return;

    const previousUser = prevAuthUserRef.current;

    // When logging out, do not transfer the previous account's cart
    // into the guest cart.
    if (previousUser && !authUserId) {
      localStorage.removeItem(GUEST_CART_KEY);
      localStorage.removeItem(LEGACY_CART_KEY);

      setItems([]);
      setIsOpen(false);
      setLoadedKey(storageKey);

      prevAuthUserRef.current = null;
      return;
    }

    // When logging in, do not transfer guest cart items
    // into the authenticated account.
    if (authUserId && !previousUser) {
      localStorage.removeItem(GUEST_CART_KEY);
      localStorage.removeItem(LEGACY_CART_KEY);
    }

    const nextItems = readCartFromStorage(storageKey);

    if (previousUser !== authUserId) {
      setIsOpen(false);
    }

    prevAuthUserRef.current = authUserId;

    setItems(nextItems);
    setLoadedKey(storageKey);
  }, [storageKey, authUserId]);

  // Save only after the correct cart has loaded.
  useEffect(() => {
    if (!isReady || !storageKey) return;

    if (items.length === 0) {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(
        storageKey,
        JSON.stringify(items)
      );
    }
  }, [items, storageKey, isReady]);

  const addItem = (item: CartItem) => {
    if (!isReady) return;

    setItems((previous) => {
      const existing = previous.find(
        (i) => i.id === item.id
      );

      if (existing) {
        return previous.map((i) =>
          i.id === item.id
            ? {
                ...i,
                quantity: i.quantity + item.quantity,
              }
            : i
        );
      }

      return [...previous, item];
    });

    setIsOpen(true);
  };

  const removeItem = (id: number) => {
    if (!isReady) return;

    setItems((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  const updateQuantity = (
    id: number,
    quantity: number
  ) => {
    if (!isReady) return;

    if (quantity <= 0) {
      removeItem(id);
      return;
    }

    setItems((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, quantity }
          : item
      )
    );
  };

  const clearCart = () => {
    if (!isReady || !storageKey) return;

    setItems([]);
    setIsOpen(false);
    localStorage.removeItem(storageKey);
  };

  const toggleCart = () => {
    if (!isReady) return;
    setIsOpen((previous) => !previous);
  };

  const totalItems = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
        isOpen,
        toggleCart,
        isReady,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (context === undefined) {
    throw new Error(
      "useCart must be used within a CartProvider"
    );
  }

  return context;
}
