import { createSlice } from "@reduxjs/toolkit";

const productSlice = createSlice({
    name: "products",

    initialState: {
        products: [],
        loading: false,
        error: null
    },

    reducers: {
        setProducts: (state, action) => {
            state.products = action.payload;
        },

        addProduct: (state, action) => {
            state.products.push(action.payload);
        },

        setLoading: (state, action) => {
            state.loading = action.payload;
        },

        setError: (state, action) => {
            state.error = action.payload;
        }
    }
});

export const {
    setProducts,
    addProduct,
    setLoading,
    setError
} = productSlice.actions;

export default productSlice.reducer;