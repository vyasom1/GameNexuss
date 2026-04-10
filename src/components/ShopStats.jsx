import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import ProductModal from './ProductModal';

const STAT_CONFIG = [
  {
    key: 'totalProducts',
    label: 'Games Listed',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'cyan',
  },
  {
    key: 'totalOrders',
    label: 'Total Orders',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
    color: 'purple',
  },
  {
    key: 'totalSellers',
    label: 'Active Sellers',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    color: 'pink',
  },
  {
    key: 'totalRevenue',
    label: 'Total Revenue',
    suffix: ' ETH',
    format: (v) => Number(v).toFixed(4),
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    color: 'green',
  },
];

const COLOR_MAP = {
  cyan: 'text-neon-cyan bg-neon-cyan/10 border-neon-cyan/20',
  purple: 'text-neon-purple bg-neon-purple/10 border-neon-purple/20',
  pink: 'text-neon-pink bg-neon-pink/10 border-neon-pink/20',
  green: 'text-neon-green bg-neon-green/10 border-neon-green/20',
};

export default function ShopStats() {
  const { stats, loading, wallet, connectWallet } = useApp();
  const [modalOpen, setModalOpen] = useState(false);

  const handleListGame = () => {
    if (!wallet) {
      connectWallet();
    } else {
      setModalOpen(true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1">
          {STAT_CONFIG.map((s) => {
            const value = stats ? (s.format ? s.format(stats[s.key]) : stats[s.key]) : 'â';
            const colorClass = COLOR_MAP[s.color];

            return (
              <div key={s.key} className="stat-card group">
                <div className={`inline-flex p-3 rounded-xl border mb-3 ${colorClass} transition-all group-hover:scale-110`}>
                  {s.icon}
                </div>
                <div className={`font-display text-2xl font-bold ${colorClass.split(' ')[0]} mb-1`}>
                  {loading ? (
                    <div className="h-7 w-16 bg-white/5 rounded animate-pulse mx-auto" />
                  ) : (
                    <>
                      {value}
                      {s.suffix && <span className="text-sm ml-1 opacity-70">{s.suffix}</span>}
                    </>
                  )}
                </div>
                <div className="font-mono text-xs text-white/40 uppercase tracking-widest">{s.label}</div>
              </div>
            );
          })}
        </div>
        
        {/* LIST GAME Button */}
        <button
          onClick={handleListGame}
          className="btn-primary px-6 py-3 text-sm font-display tracking-wider uppercase ml-4"
          title="List a new game on the marketplace"
        >
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            List Game
          </span>
        </button>
      </div>

      {/* Product Modal */}
      <ProductModal open={modalOpen} onClose={() => setModalOpen(false)} editProduct={null} />
    </div>
  );
}
