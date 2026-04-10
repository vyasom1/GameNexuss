import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import OrdersList from '../components/OrdersList';

export default function OrdersPage() {
  const { wallet, connectWallet } = useApp();
  const [activeTab, setActiveTab] = useState('purchases');

  if (!wallet) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="card p-12 text-center max-w-md mx-auto">
          <div className="text-5xl mb-4">🔌</div>
          <h2 className="font-display text-xl text-white uppercase tracking-wider mb-2">Wallet Required</h2>
          <p className="font-body text-white/40 text-sm mb-6">
            Connect your wallet to view your orders.
          </p>
          <button onClick={connectWallet} className="btn-primary w-full">
            Connect Wallet
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="section-title mb-8">Orders</h1>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/10 mb-8">
        {[
          { key: 'purchases', label: 'My Purchases', icon: '🛒' },
          { key: 'sales', label: 'My Sales', icon: '💰' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`
              flex items-center gap-2 px-5 py-3 font-display text-xs tracking-widest uppercase
              border-b-2 transition-all -mb-px
              ${activeTab === tab.key
                ? 'text-neon-cyan border-neon-cyan'
                : 'text-white/40 border-transparent hover:text-white/70'
              }
            `}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'purchases' && (
        <div>
          <p className="font-mono text-xs text-white/30 uppercase tracking-widest mb-4">
            Games you have purchased
          </p>
          <OrdersList sellerMode={false} />
        </div>
      )}

      {activeTab === 'sales' && (
        <div>
          <p className="font-mono text-xs text-white/30 uppercase tracking-widest mb-4">
            Orders placed for your listed games
          </p>
          <OrdersList sellerMode={true} />
        </div>
      )}
    </main>
  );
}
