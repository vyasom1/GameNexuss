import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { fetchOrders } from '../blockchain/shopService';

const STATUS_STYLES = {
  PLACED: 'status-placed',
  DELIVERED: 'status-delivered',
  CANCELLED: 'status-cancelled',
};

export default function OrdersList({ sellerMode = false }) {
  const { wallet, orders, cancelOrderById, deliverOrderById, txLoading, products } = useApp();
  const [allOrders, setAllOrders] = useState([]);
  const [loadingAll, setLoadingAll] = useState(false);

  // In seller mode, load all orders to find ones for their products
  useEffect(() => {
    if (sellerMode) {
      loadAllOrders();
    }
  }, [sellerMode]);

  const loadAllOrders = async () => {
    setLoadingAll(true);
    try {
      const ords = await fetchOrders();
      setAllOrders(ords);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAll(false);
    }
  };

  const displayOrders = sellerMode
    ? allOrders.filter((o) =>
        products.find(
          (p) => p.id === o.productId && p.owner?.toLowerCase() === wallet?.address?.toLowerCase()
        )
      )
    : orders;

  const getProduct = (productId) => products.find((p) => p.id === productId);

  const formatDate = (ts) =>
    ts ? new Date(ts * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

  const truncate = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '';

  if (!wallet) {
    return (
      <div className="card p-12 text-center">
        <div className="text-4xl mb-3">🔌</div>
        <p className="text-white/50 font-body">Connect your wallet to view orders</p>
      </div>
    );
  }

  if (loadingAll) {
    return (
      <div className="flex justify-center py-12">
        <div className="spinner" />
      </div>
    );
  }

  if (displayOrders.length === 0) {
    return (
      <div className="card p-12 text-center">
        <div className="text-4xl mb-3">📭</div>
        <p className="text-white/50 font-body">
          {sellerMode ? 'No orders for your products yet' : 'No orders yet'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {displayOrders.map((order) => {
        const product = getProduct(order.productId);
        const isBuyer = order.buyer?.toLowerCase() === wallet?.address?.toLowerCase();
        const isSeller = product?.owner?.toLowerCase() === wallet?.address?.toLowerCase();

        return (
          <div key={order.id} className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            {/* Product image */}
            <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-dark-500">
              {product?.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              ) : (
                <div className="w-full h-full bg-neon-cyan/5 flex items-center justify-center">
                  <span className="text-xl">🎮</span>
                </div>
              )}
            </div>

            {/* Order info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-display font-bold text-sm text-white uppercase tracking-wider">
                  {product?.name || `Product #${order.productId}`}
                </span>
                <span className={STATUS_STYLES[order.status]}>
                  {order.status}
                </span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono text-white/40">
                <span>Order #{order.id}</span>
                <span>Qty: {order.quantity}</span>
                <span>Total: <span className="text-neon-cyan">{order.totalPrice} ETH</span></span>
                <span>{formatDate(order.timestamp)}</span>
                {sellerMode && <span>Buyer: {truncate(order.buyer)}</span>}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 flex-shrink-0">
              {isBuyer && order.status === 'PLACED' && (
                <button
                  onClick={() => cancelOrderById(order.id)}
                  disabled={txLoading}
                  className="btn-danger py-1.5 px-3 text-xs"
                >
                  {txLoading ? '...' : 'Cancel'}
                </button>
              )}
              {isSeller && order.status === 'PLACED' && (
                <button
                  onClick={() => deliverOrderById(order.id)}
                  disabled={txLoading}
                  className="btn-success py-1.5 px-3 text-xs"
                >
                  {txLoading ? '...' : 'Mark Delivered'}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
