// src/context/CartContext.js
import React, { createContext, useContext, useReducer, useEffect } from 'react';

// ─── État initial ─────────────────────────────────────────────────────────────
const initialState = {
  items: [],          // { id, titre, prix, image, quantite, stock }
  isOpen: false,
};

// ─── Reducer ──────────────────────────────────────────────────────────────────
function cartReducer(state, action) {
  switch (action.type) {
    case 'LOAD':
      return { ...state, items: action.payload };

    case 'ADD': {
      const { item } = action;
      const existing = state.items.find(i => i.id === item.id);
      if (existing) {
        // incrémenter sans dépasser le stock
        const newQty = Math.min(existing.quantite + 1, item.stock ?? 99);
        return {
          ...state,
          items: state.items.map(i =>
            i.id === item.id ? { ...i, quantite: newQty } : i
          ),
        };
      }
      return { ...state, items: [...state.items, { ...item, quantite: 1 }] };
    }

    case 'REMOVE':
      return { ...state, items: state.items.filter(i => i.id !== action.id) };

    case 'UPDATE_QTY': {
      const { id, qty } = action;
      if (qty <= 0) return { ...state, items: state.items.filter(i => i.id !== id) };
      return {
        ...state,
        items: state.items.map(i => (i.id === id ? { ...i, quantite: qty } : i)),
      };
    }

    case 'CLEAR':
      return { ...state, items: [] };

    case 'TOGGLE_CART':
      return { ...state, isOpen: !state.isOpen };

    case 'CLOSE_CART':
      return { ...state, isOpen: false };

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Charger depuis localStorage au montage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('lg_cart');
      if (saved) dispatch({ type: 'LOAD', payload: JSON.parse(saved) });
    } catch {
      // localStorage indisponible ou données corrompues → on ignore
    }
  }, []);

  // Sauvegarder à chaque changement du panier
  useEffect(() => {
    try {
      localStorage.setItem('lg_cart', JSON.stringify(state.items));
    } catch {
      // quota dépassé → on ignore
    }
  }, [state.items]);

  // ─── Sélecteurs calculés ────────────────────────────────────────────────────
  const totalItems    = state.items.reduce((acc, i) => acc + i.quantite, 0);
  const totalPrice    = state.items.reduce((acc, i) => acc + i.prix * i.quantite, 0);
  const isInCart = (id) => state.items.some(i => i.id === id);

  // ─── Actions ────────────────────────────────────────────────────────────────
  const addToCart      = (item)      => dispatch({ type: 'ADD',        item });
  const removeFromCart = (id)        => dispatch({ type: 'REMOVE',     id });
  const updateQty      = (id, qty)   => dispatch({ type: 'UPDATE_QTY', id, qty });
  const clearCart      = ()          => dispatch({ type: 'CLEAR' });
  const toggleCart     = ()          => dispatch({ type: 'TOGGLE_CART' });
  const closeCart      = ()          => dispatch({ type: 'CLOSE_CART' });

  return (
    <CartContext.Provider value={{
      items: state.items,
      isOpen: state.isOpen,
      totalItems,
      totalPrice,
      isInCart,
      addToCart,
      removeFromCart,
      updateQty,
      clearCart,
      toggleCart,
      closeCart,
    }}>
      {children}
    </CartContext.Provider>
  );
}

// ─── Hook personnalisé ────────────────────────────────────────────────────────
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart doit être utilisé dans un CartProvider');
  return ctx;
}

export default CartContext;
