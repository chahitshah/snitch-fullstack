
import { createSlice } from "@reduxjs/toolkit";

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: null,
        loading: false,
        error: null,
        isInitialized: false
    },
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
        },
        setLoading: (state, action) => {
            state.loading = action.payload;
        },
        setError: (state, action) => {
            state.error = action.payload;
        },
        clearUser: (state) => {
            state.user = null;
            state.error = null;
        },
        setInitialized: (state)=>{
            state.isInitialized = true;
        }
    }
});

export const { setError, setLoading, setUser, clearUser ,setInitialized} = authSlice.actions;

export default authSlice.reducer;
