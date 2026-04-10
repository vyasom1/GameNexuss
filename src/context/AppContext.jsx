import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import * as shopService from '../blockchain/shopService';
import { initCometChat, loginCometChat, logoutCometChat } from '../blockchain/cometChatService';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [wallet, setWallet] = useState(null);         // { address, balance }
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [cart, setCart] = useState([]);                // [{ product, quantity }]
  const [loading, setLoading] = useState(false);
  const [txLoading, setTxLoading] = useState(false);
  const [cometUser, setCometUser] = useState(null);

  // ─── Init ──────────────────────────────────────────────────────────────

  useEffect(() => {
    initCometChat();
    loadInitialData();
    checkWallet();
    listenAccountChanges();
  }, []);

  const loadInitialData = async () => {
    setLoading(true);
    try {
      const [prods, sts] = await Promise.all([
        shopService.fetchProducts(),
        shopService.fetchStats(),
      ]);
      console.log('Loaded products:', prods.length, prods);
      setProducts(prods);
      setStats(sts);
    } catch (err) {
      console.error('Initial load failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkWallet = async () => {
    if (typeof window.ethereum === 'undefined') return;
    const info = await shopService.getWalletInfo();
    if (info) {
      setWallet(info);
      loginChat(info.address);
      loadOrders(info.address);
    }
  };

  const listenAccountChanges = () => {
    if (!window.ethereum) return;
    window.ethereum.on('accountsChanged', async (accounts) => {
      if (accounts.length === 0) {
        setWallet(null);
        setCometUser(null);
        await logoutCometChat();
      } else {
        const info = await shopService.getWalletInfo();
        setWallet(info);
        loginChat(info.address);
        loadOrders(info.address);
      }
    });
  };

  // ─── Wallet ────────────────────────────────────────────────────────────

  const connectWallet = async () => {
    try {
      const info = await shopService.connectWallet();
      setWallet(info);
      loginChat(info.address);
      loadOrders(info.address);
      toast.success('Wallet connected!');
    } catch (err) {
      toast.error(err.message || 'Failed to connect wallet');
    }
  };

  const disconnectWallet = async () => {
    try {
      // Clear wallet state
      setWallet(null);
      setCometUser(null);
      
      // Logout from CometChat
      await logoutCometChat();
      
      // Clear orders
      setOrders([]);
      
      // Show success message
      toast.success('Wallet disconnected!');
    } catch (err) {
      console.error('Disconnect error:', err);
      toast.error('Failed to disconnect wallet');
    }
  };

  // ─── CometChat ─────────────────────────────────────────────────────────

  const loginChat = async (address) => {
    const user = await loginCometChat(address);
    if (user) setCometUser(user);
  };

  // ─── Products ──────────────────────────────────────────────────────────

  const refreshProducts = useCallback(async () => {
    console.log('Refreshing products from blockchain...');
    const prods = await shopService.fetchProducts();
    console.log('Refreshed products:', prods.length, prods);
    setProducts(prods);
    const sts = await shopService.fetchStats();
    setStats(sts);
  }, [setProducts, setStats]);

  const addProduct = async (data) => {
    setTxLoading(true);
    try {
      await shopService.createProduct(data);
      await refreshProducts();
      toast.success('Product listed successfully!');
    } catch (err) {
      toast.error(err?.reason || err?.message || 'Transaction failed');
      throw err;
    } finally {
      setTxLoading(false);
    }
  };

  const editProduct = async (id, data) => {
    setTxLoading(true);
    try {
      await shopService.updateProduct(id, data);
      await refreshProducts();
      toast.success('Product updated!');
    } catch (err) {
      toast.error(err?.reason || err?.message || 'Transaction failed');
      throw err;
    } finally {
      setTxLoading(false);
    }
  };

  const removeProduct = async (id) => {
    setTxLoading(true);
    try {
      await shopService.deleteProduct(id);
      await refreshProducts();
      toast.success('Product removed!');
    } catch (err) {
      toast.error(err?.reason || err?.message || 'Transaction failed');
      throw err;
    } finally {
      setTxLoading(false);
    }
  };

  // ─── Orders ────────────────────────────────────────────────────────────

  const loadOrders = async (address) => {
    try {
      const ords = address
        ? await shopService.fetchBuyerOrders(address)
        : await shopService.fetchOrders();
      setOrders(ords);
    } catch (err) {
      console.error('loadOrders error:', err);
    }
  };

  const placeOrder = async (productId, quantity, pricePerUnit) => {
    setTxLoading(true);
    try {
      await shopService.createOrder(productId, quantity, pricePerUnit);
      await refreshProducts();
      if (wallet) await loadOrders(wallet.address);
      // Update wallet balance
      const info = await shopService.getWalletInfo();
      setWallet(info);
      toast.success('Order placed!');
      setCart((prev) => prev.filter((item) => item.product.id !== productId));
    } catch (err) {
      toast.error(err?.reason || err?.message || 'Transaction failed');
      throw err;
    } finally {
      setTxLoading(false);
    }
  };

  const cancelOrderById = async (orderId) => {
    setTxLoading(true);
    try {
      await shopService.cancelOrder(orderId);
      if (wallet) await loadOrders(wallet.address);
      await refreshProducts();
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err?.reason || err?.message || 'Transaction failed');
    } finally {
      setTxLoading(false);
    }
  };

  const deliverOrderById = async (orderId) => {
    setTxLoading(true);
    try {
      await shopService.deliverOrder(orderId);
      if (wallet) await loadOrders(wallet.address);
      toast.success('Order marked as delivered!');
    } catch (err) {
      toast.error(err?.reason || err?.message || 'Transaction failed');
    } finally {
      setTxLoading(false);
    }
  };

  // ─── Cart ──────────────────────────────────────────────────────────────

  const addToCart = (product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        const newQty = Math.min(existing.quantity + quantity, product.stock);
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: newQty } : i
        );
      }
      return [...prev, { product, quantity }];
    });
    toast.success(`${product.name} added to cart`);
  };

  const removeFromCart = (productId) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateCartQty = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0
  );

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // ─── Context Value ─────────────────────────────────────────────────────

  return (
    <AppContext.Provider
      value={{
        wallet,
        connectWallet,
        disconnectWallet,
        products,
        stats,
        orders,
        loading,
        txLoading,
        cart,
        cartTotal,
        cartCount,
        cometUser,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        addProduct,
        editProduct,
        removeProduct,
        placeOrder,
        cancelOrderById,
        deliverOrderById,
        refreshProducts,
        loadOrders,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
