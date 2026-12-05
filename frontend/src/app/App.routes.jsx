import { useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Login from "../features/auth/components/pages/Login.jsx";
import Register from "../features/auth/components/pages/Register.jsx";
import Welcome from "../features/auth/components/pages/Welcome.jsx";
import Profile from "../features/auth/components/pages/Profile.jsx";
import ForgotPassword from "../features/auth/components/pages/ForgotPassword.jsx";
import VerifyResetOTP from "../features/auth/components/pages/VerifyResetOTP.jsx";
import ResetPassword from "../features/auth/components/pages/ResetPassword.jsx";

import CreateProduct from "../features/products/pages/CreateProduct.jsx";
import AllProducts from "../features/products/pages/AllProducts.jsx";
import Home from "../features/products/pages/Home.jsx";
import ProductDetails from "../features/products/pages/ProductDetails.jsx";

import ProtectedRoute from "../components/ProtectedRoute.jsx";
import { useAuth } from "../features/auth/hook/useAuth.js";

function AuthInitializer() {
  const { handleGetMe } = useAuth();

  useEffect(() => {
    handleGetMe();
  }, [handleGetMe]);

  return null;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthInitializer />
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Home />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-reset-otp" element={<VerifyResetOTP />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/products/all" element={<AllProducts />} />
        <Route path="/products/:productId" element={<ProductDetails />} />

        {/* Authenticated routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Seller-only routes */}
        <Route element={<ProtectedRoute allowedRoles={["seller"]} />}>
          <Route path="/products/create" element={<CreateProduct />} />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
