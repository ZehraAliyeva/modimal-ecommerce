import { createSlice } from "@reduxjs/toolkit";

const WISHLIST_KEY = "modimal_wishlist";

const loadWishlist = () => {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveWishlist = (items) => {
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
};

const getItemId = (item) => String(item?._id ?? item?.id ?? item?.productId ?? item ?? "");

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState: {
    items: loadWishlist(),
  },
  reducers: {
    toggleWishlist: (state, action) => {
      const payload = action.payload;
      const targetId = getItemId(payload);
      if (!targetId) return;

      const exists = state.items.some((item) => getItemId(item) === targetId);
      if (exists) {
        state.items = state.items.filter((item) => getItemId(item) !== targetId);
      } else {
        state.items.push(
          typeof payload === "object" && payload !== null
            ? { ...payload, _id: targetId, id: targetId }
            : { _id: targetId, id: targetId }
        );
      }

      saveWishlist(state.items);
    },
  },
});

export const { toggleWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;