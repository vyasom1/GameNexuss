import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import CartItem from '../components/CartItem';

export default function CartPage() {
  const {
    wallet, connectWallet,
    cart, cartTotal, cartCount,
    removeFromCart, updateCartQty, clearCart,
    placeOrder, txLoading,
  } = useApp();
  const [checkingOut, setCheckingOut] = useState(false);

  const fee = cartTotal * 0.025;
  const total = cartTotal + fee;

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setCheckingOut(true);
    try {
      for (const item of cart) {
        await placeOrder(item.product.id, item.quantity, item.product.price);
      }
    } catch (err) {
      // errors are toasted in context
    } finally {
      setCheckingOut(false);
    }
  };

  // Not connected
  if (!wallet) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="card p-12 text-center max-w-md mx-auto">
          <div className="text-5xl mb-4">🔌</div>
          <h2 className="font-display text-xl text-white uppercase tracking-wider mb-2">Wallet Required</h2>
          <p className="font-body text-white/40 text-sm mb-6">
            Connect your MetaMask wallet to view and checkout your cart.
          </p>
          <button onClick={connectWallet} className="btn-primary w-full">
            Connect Wallet
          </button>
        </div>
      </main>
    );
  }

  // Empty cart
  if (cart.length === 0) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="card p-12 text-center max-w-md mx-auto">
          <div className="text-5xl mb-4">🛒</div>
          <h2 className="font-display text-xl text-white uppercase tracking-wider mb-2">Your Cart is Empty</h2>
          <p className="font-body text-white/40 text-sm mb-6">
            Browse the game library and add some titles to your cart.
          </p>
          <Link to="/" className="btn-primary">
            Browse Games
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="section-title">Your Cart</h1>
        <button
          onClick={clearCart}
          className="font-mono text-xs text-white/30 hover:text-red-400 transition-colors uppercase tracking-widest"
        >
          Clear all
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Cart items — 2/3 */}
        <div className="lg:col-span-2 space-y-3">
          {cart.map((item) => (
            <CartItem
              key={item.product.id}
              item={item}
              onUpdate={updateCartQty}
              onRemove={removeFromCart}
            />
          ))}
        </div>

        {/* Order summary — 1/3 */}
        <div className="lg:col-span-1">
          <div className="card p-6 sticky top-24 space-y-4">
            <h2 className="font-display font-bold text-base tracking-wider text-white uppercase">
              Order Summary
            </h2>

            {/* Line items */}
            <div className="space-y-3 py-3 border-t border-b border-white/5">
              {cart.map((item) => (
                <div key={item.product.id} className="flex justify-between items-center">
                  <span className="font-body text-sm text-white/50 truncate max-w-[60%]">
                    {item.product.name} ×{item.quantity}
                  </span>
                  <span className="font-mono text-sm text-white/70">
                    {(Number(item.product.price) * item.quantity).toFixed(4)} ETH
                  </span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-mono text-sm text-white/40">Subtotal</span>
                <span className="font-mono text-sm text-white/70">{cartTotal.toFixed(4)} ETH</span>
              </div>
              <div className="flex justify-between">
                <span className="font-mono text-sm text-white/40">Platform fee (2.5%)</span>
                <span className="font-mono text-sm text-white/70">{fee.toFixed(4)} ETH</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10">
                <span className="font-display font-bold text-sm text-white uppercase">Total</span>
                <span className="font-display font-bold text-lg neon-text">{total.toFixed(4)} ETH</span>
              </div>
              <div className="text-right">
                <span className="font-mono text-[10px] text-white/20">
                  ≈ ${(total * 2000).toFixed(2)} USD
                </span>
              </div>
            </div>

            {/* Checkout button */}
            <button
              onClick={handleCheckout}
              disabled={txLoading || checkingOut}
              className="btn-primary w-full py-3 text-base"
            >
              {txLoading || checkingOut ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" />
                  Processing {cartCount} order{cartCount > 1 ? 's' : ''}...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Checkout All ({cartCount} item{cartCount > 1 ? 's' : ''})
                </span>
              )}
            </button>

            <p className="font-mono text-[10px] text-white/20 text-center">
              Each item is a separate on-chain transaction
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
