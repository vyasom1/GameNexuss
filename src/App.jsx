import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './views/Home';
import ProductPage from './views/ProductPage';
import CartPage from './views/CartPage';
import OrdersPage from './views/OrdersPage';
import ChatPage from './views/ChatPage';
import SellerPage from './views/SellerPage';
import StatsPage from './views/StatsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <ScrollToTop />
      <Header />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/seller" element={<SellerPage />} />
          <Route path="/stats" element={<StatsPage />} />
          {/* 404 fallback */}
          <Route path="*" element={
            <div className="max-w-7xl mx-auto px-4 py-32 text-center">
              <div className="font-display text-8xl font-black text-neon-cyan/10 mb-4">404</div>
              <h2 className="font-display text-2xl text-white/50 uppercase tracking-wider mb-4">Page Not Found</h2>
              <a href="/" className="btn-primary">Back to Shop</a>
            </div>
          } />
        </Routes>
      </div>
      <Footer />

      <ToastContainer
        position="bottom-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
        toastStyle={{
          background: '#111827',
          border: '1px solid rgba(0,245,255,0.15)',
          fontFamily: '"Rajdhani", sans-serif',
          fontSize: '14px',
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppLayout />
      </AppProvider>
    </BrowserRouter>
  );
}
