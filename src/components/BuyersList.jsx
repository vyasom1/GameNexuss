import React, { useEffect, useState } from 'react';
import { fetchOrders } from '../blockchain/shopService';

const STATUS_STYLES = {
  PLACED: 'badge-yellow',
  DELIVERED: 'badge-green',
  CANCELLED: 'badge-red',
};

const truncate = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '—';

export default function BuyersList({ productId }) {
  const [buyers, setBuyers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!productId) return;
    const load = async () => {
      setLoading(true);
      try {
        const all = await fetchOrders();
        const filtered = all.filter((o) => o.productId === Number(productId));
        setBuyers(filtered);
      } catch (err) {
        console.error('BuyersList error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [productId]);

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-12 bg-white/5 animate-pulse rounded-lg" />
        ))}
      </div>
    );
  }

  if (buyers.length === 0) {
    return (
      <div className="card p-6 text-center">
        <p className="font-mono text-xs text-white/30 uppercase tracking-widest">No purchases yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {buyers.map((order) => (
        <div key={order.id} className="card px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-neon-purple/10 border border-neon-purple/20 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-neon-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <div className="font-mono text-sm text-white/80">{truncate(order.buyer)}</div>
              <div className="font-mono text-xs text-white/30">Order #{order.id}</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="font-mono text-xs text-white/50">Qty</div>
              <div className="font-display font-bold text-sm text-neon-cyan">{order.quantity}</div>
            </div>
            <div className="text-right hidden sm:block">
              <div className="font-mono text-xs text-white/50">Total</div>
              <div className="font-mono text-sm text-white/80">{order.totalPrice} ETH</div>
            </div>
            <span className={`badge ${STATUS_STYLES[order.status] || 'badge-cyan'}`}>
              {order.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
