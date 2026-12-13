import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "modimal_cart";

const sanitizeQty = (val) => {
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 1;
};

const sanitizePrice = (val) => {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : 0;
};

const loadCartFromStorage = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => item && (item.productId || item._id || item.id))
      .map((item) => ({
        ...item,
        productId: String(item.productId ?? item._id ?? item.id),
        quantity: sanitizeQty(item.quantity ?? item.qty),
        price: sanitizePrice(item.price ?? item.finalPrice),
      }));
  } catch {
    return [];
  }
};

const saveCartToStorage = (items) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
};

const isSameCartItem = (a, b) =>
  String(a.productId ?? a._id ?? a.id) === String(b.productId ?? b._id ?? b.id) &&
  String(a.size || "") === String(b.size || "") &&
  String(a.color || "") === String(b.color || "");

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    items: loadCartFromStorage(),
  },
  reducers: {
    addToCart: (state, action) => {
      const payload = action.payload || {};
      const pid = String(payload.productId ?? payload._id ?? payload.id ?? "");
      if (!pid) return;

      const normalized = {
        ...payload,
        productId: pid,
        size: payload.size || "",
        color: payload.color || "",
        price: sanitizePrice(payload.price ?? payload.finalPrice),
        quantity: sanitizeQty(payload.quantity ?? payload.qty),
      };

      const existingIndex = state.items.findIndex((item) =>
        isSameCartItem(item, normalized)
      );

      if (existingIndex !== -1) {
        state.items[existingIndex].quantity =
          sanitizeQty(state.items[existingIndex].quantity) + normalized.quantity;
      } else {
        state.items.push(normalized);
      }

      saveCartToStorage(state.items);
    },

    updateQuantity: (state, action) => {
      const payload = action.payload || {};
      const nextQty = Number(payload.quantity);
      const idx = state.items.findIndex((item) => isSameCartItem(item, payload));
      if (idx === -1) return;

      if (!Number.isFinite(nextQty) || nextQty <= 0) {
        state.items.splice(idx, 1);
      } else {
        state.items[idx].quantity = Math.floor(nextQty);
      }

      saveCartToStorage(state.items);
    },

    removeFromCart: (state, action) => {
      const payload = action.payload || {};
      state.items = state.items.filter((item) => !isSameCartItem(item, payload));
      saveCartToStorage(state.items);
    },

    clearCart: (state) => {
      state.items = [];
      saveCartToStorage([]);
    },
  },
});

export const { addToCart, updateQuantity, removeFromCart, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;