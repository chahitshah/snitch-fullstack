import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "../features/auth/components/pages/Login.jsx";
import Register from "../features/auth/components/pages/Register.jsx";
import Welcome from "../features/auth/components/pages/Welcome.jsx";
import Profile from "../features/auth/components/pages/Profile.jsx";
import CreateProduct from "../features/products/pages/CreateProduct.jsx";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/products/create" element={<CreateProduct />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
