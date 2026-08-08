import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import ShopPage from './pages/ShopPage';
import AboutPage from './pages/AboutPage';
import CustomerLogin from './pages/CustomerLogin';
import CustomerRegister from './pages/CustomerRegister';
import MyBookings from './pages/MyBookings';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';

// Guard: redirect to login if not admin
const AdminRoute = ({ children }) => {
  const { isAdmin } = useAuth();
  return isAdmin ? children : <Navigate to="/admin/login" replace />;
};

// Guard: redirect to login if not a logged-in customer
const CustomerRoute = ({ children }) => {
  const { isCustomer } = useAuth();
  return isCustomer ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <Routes>
      {/* ── Customer Routes ── */}
      <Route path="/" element={<HomePage />} />
      <Route path="/services" element={<ServicesPage />} />
      <Route path="/services/:categoryKey" element={<ServicesPage />} />
      <Route path="/shop" element={<ShopPage />} />
      <Route path="/shop/:categoryKey" element={<ShopPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/login" element={<CustomerLogin />} />
      <Route path="/register" element={<CustomerRegister />} />
      <Route path="/my-bookings" element={<CustomerRoute><MyBookings /></CustomerRoute>} />

      {/* ── Admin Routes ── */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin/*"
        element={
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
