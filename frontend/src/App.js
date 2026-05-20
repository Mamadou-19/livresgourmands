// src/App.js
import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';

// Contextes
import { CartProvider }   from './context/CartContext';
import { AuthProvider }   from './context/AuthContext';

// Layout
import Navbar      from './components/layout/Navbar';
import Footer      from './components/layout/Footer';
import CartDrawer  from './components/layout/CartDrawer';

// Pages
import HomePage        from './pages/HomePage';
import ProductPage     from './pages/ProductPage';
import CartPage        from './pages/CartPage';
import LoginPage       from './pages/LoginPage';
import AdminDashboard  from './pages/AdminDashboard';

// Guards
import ProtectedRoute  from './components/ui/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          {/* Le drawer de panier est accessible sur toutes les pages */}
          <CartDrawer />

          <Routes>
            {/* ── Page admin : layout sans navbar/footer ── */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* ── Pages publiques avec layout standard ── */}
            <Route
              path="*"
              element={
                <div className="d-flex flex-column" style={{ minHeight: '100vh' }}>
                  <Navbar />
                  <div className="flex-grow-1">
                    <Routes>
                      <Route path="/"           element={<HomePage />}   />
                      <Route path="/produit/:id" element={<ProductPage />} />
                      <Route path="/panier"      element={<CartPage />}   />
                      <Route path="/login"       element={<LoginPage />}  />
                      <Route path="*"            element={
                        <div className="container py-5 text-center">
                          <h1 className="display-1">404</h1>
                          <p className="lead">Page introuvable</p>
                          <a href="/" className="btn btn-warning">Retour à l'accueil</a>
                        </div>
                      } />
                    </Routes>
                  </div>
                  <Footer />
                </div>
              }
            />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
