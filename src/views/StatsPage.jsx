import React, { useState, useEffect, useMemo } from 'react';
import ShopStats from '../components/ShopStats';
import Loader from '../components/Loader';
import * as shopService from '../blockchain/shopService';
import { useApp } from '../context/AppContext';

const STATUS_STYLES = {
  PLACED: 'badge-yellow',
  DELIVERED: 'badge-green',
  CANCELLED: 'badge-red',
};

const truncate = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '—';
const formatDate = (ts) =>
  ts ? new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

const PAGE_SIZE = 20;

export default function StatsPage() {
  const { products } = useApp();
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);

  useEffect(() => {
    shopService.fetchOrders()
      .then((ords) => setAllOrders([...ords].reverse()))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Top products by order count
  const topProducts = useMemo(() => {
    const countMap = {};
    allOrders.forEach((o) => {
      if (o.status !== 'CANCELLED') {
        countMap[o.productId] = (countMap[o.productId] || 0) + o.quantity;
      }
    });
    return Object.entries(countMap)
      .map(([pid, qty]) => ({
        product: products.find((p) => p.id === Number(pid)),
        qty,
        pid: Number(pid),
      }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);
  }, [allOrders, products]);

  // Recent sellers: unique seller addresses with their product count
  const recentSellers = useMemo(() => {
    const sellerMap = {};
    products.forEach((p) => {
      if (!sellerMap[p.owner]) sellerMap[p.owner] = 0;
      sellerMap[p.owner]++;
    });
    return Object.entries(sellerMap)
      .map(([addr, count]) => ({ addr, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [products]);

  const paged = allOrders.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(allOrders.length / PAGE_SIZE);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">

      <h1 className="section-title">Platform Stats</h1>

      {/* Stats cards */}
      <ShopStats />

      {/* All Orders table */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold text-white uppercase tracking-wider">
            All Orders
          </h2>
          <span className="font-mono text-xs text-white/30">{allOrders.length} total</span>
        </div>

        {loading ? (
          <Loader text="Loading orders" />
        ) : allOrders.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="font-mono text-xs text-white/30 uppercase">No orders yet</p>
          </div>
        ) : (
          <>
            <div className="neon-border rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-dark-500 border-b border-white/5">
                      {['Order #', 'Product', 'Buyer', 'Qty', 'Total ETH', 'Status', 'Date'].map((h) => (
                        <th key={h} className="px-4 py-3 text-left font-mono text-xs text-white/30 uppercase tracking-widest whitespace-nowrap">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((order, i) => {
                      const product = products.find((p) => p.id === order.productId);
                      return (
                        <tr
                          key={order.id}
                          className={`border-b border-white/5 transition-colors hover:bg-white/3
                            ${i % 2 === 0 ? 'bg-dark-600' : 'bg-dark-700'}`}
                        >
                          <td className="px-4 py-3 font-mono text-xs text-neon-cyan">#{order.id}</td>
                          <td className="px-4 py-3">
                            <span className="font-body text-sm text-white/70 truncate block max-w-[140px]">
                              {product?.name || `Product #${order.productId}`}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-white/50">{truncate(order.buyer)}</td>
                          <td className="px-4 py-3 font-mono text-xs text-white/70 text-center">{order.quantity}</td>
                          <td className="px-4 py-3 font-mono text-xs text-white/70">{order.totalPrice}</td>
                          <td className="px-4 py-3">
                            <span className={`badge ${STATUS_STYLES[order.status] || 'badge-cyan'}`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-white/30 whitespace-nowrap">
                            {formatDate(order.timestamp)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-4">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-30"
                >
                  ← Prev
                </button>
                <span className="font-mono text-xs text-white/40">
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="btn-secondary py-1.5 px-3 text-xs disabled:opacity-30"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Top products */}
      <section>
        <h2 className="font-display text-xl font-bold text-white uppercase tracking-wider mb-6">
          Top Products
        </h2>
        {topProducts.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="font-mono text-xs text-white/30 uppercase">No sales data yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {topProducts.map(({ product, qty, pid }, i) => (
              <div key={pid} className="card p-4 flex items-center gap-4">
                <div className="font-display font-black text-3xl text-white/10 w-8 text-center flex-shrink-0">
                  {i + 1}
                </div>
                {product?.imageUrl && (
                  <img
                    src={product.imageUrl}
                    alt={product?.name}
                    className="w-12 h-10 rounded-lg object-cover flex-shrink-0"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="font-display font-bold text-white text-sm uppercase tracking-wider truncate">
                    {product?.name || `Product #${pid}`}
                  </div>
                  <div className="font-mono text-xs text-neon-cyan">{qty} units sold</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent sellers */}
      <section>
        <h2 className="font-display text-xl font-bold text-white uppercase tracking-wider mb-6">
          Active Sellers
        </h2>
        {recentSellers.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="font-mono text-xs text-white/30 uppercase">No sellers yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recentSellers.map(({ addr, count }) => (
              <div key={addr} className="card px-4 py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-neon-purple/10 border border-neon-purple/20 flex items-center justify-center">
                    <svg className="w-4 h-4 text-neon-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <span className="font-mono text-sm text-white/70">{truncate(addr)}</span>
                </div>
                <span className="badge badge-cyan">{count} listing{count !== 1 ? 's' : ''}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
