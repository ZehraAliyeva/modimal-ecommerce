import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/api";

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await API.get("/products", { params });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Məhsullar yüklənmədi"
      );
    }
  }
);

export const fetchBestSellers = createAsyncThunk(
  "products/fetchBestSellers",
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get("/products", {
        params: { collection: "best-seller", limit: 3 },
      });
      return response.data?.data || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Best Sellers yüklənmədi"
      );
    }
  }
);

export const fetchModiweek = createAsyncThunk(
  "products/fetchModiweek",
  async (_, { rejectWithValue }) => {
    try {
      const response = await API.get("/collections/modiweek");
      const data = response.data?.data || response.data;
      return data?.collection?.items || [];
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Modiweek yüklənmədi"
      );
    }
  }
);

export const fetchSingleProduct = createAsyncThunk(
  "products/fetchSingleProduct",
  async (id, { rejectWithValue }) => {
    try {
      const response = await API.get(`/products/${id}`);
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Məhsul tapılmadı"
      );
    }
  }
);

export const fetchFilterOptions = createAsyncThunk(
  "products/fetchFilterOptions",
  async (params = {}, { rejectWithValue }) => {
    try {
      const response = await API.get("/products/filters", { params });
      return response.data?.data || response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Filtrlər yüklənmədi"
      );
    }
  }
);

const productSlice = createSlice({
  name: "products",
  initialState: {
    items: [],
    bestSellers: [],
    modiweekDays: [],
    selectedProduct: null,
    filters: {
      categories: [],
      colors: [],
      sizes: [],
      collections: [],
    },
    pagination: {
      page: 1,
      limit: 12,
      total: 0,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload?.data || [];
        if (action.payload?.pagination) {
          state.pagination = action.payload.pagination;
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchBestSellers.fulfilled, (state, action) => {
        state.bestSellers = action.payload || [];
      })
      .addCase(fetchModiweek.fulfilled, (state, action) => {
        state.modiweekDays = action.payload || [];
      })
      .addCase(fetchSingleProduct.pending, (state) => {
        state.loading = true;
        state.selectedProduct = null;
      })
      .addCase(fetchSingleProduct.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedProduct = action.payload;
      })
      .addCase(fetchSingleProduct.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchFilterOptions.fulfilled, (state, action) => {
        if (action.payload) {
          state.filters = action.payload;
        }
      });
  },
});

export default productSlice.reducer;