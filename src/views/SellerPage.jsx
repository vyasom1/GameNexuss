import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import ProductModal from '../components/ProductModal';
import Loader from '../components/Loader';
import * as shopService from '../blockchain/shopService';

const truncate = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '';

export default function SellerPage() {
  const { wallet, connectWallet, removeProduct, txLoading, orders } = useApp();
  const [myProducts, setMyProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const loadMyProducts = async () => {
    if (!wallet) return;
    setLoading(true);
    try {
      const prods = await shopService.fetchSellerProducts(wallet.address);
      setMyProducts(prods);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyProducts();
  }, [wallet]);

  const handleEdit = (product) => {
    setEditTarget(product);
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    await removeProduct(id);
    setConfirmId(null);
    loadMyProducts();
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setEditTarget(null);
    loadMyProducts();
  };

  // Stats: total sold per product
  const soldMap = {};
  orders.forEach((o) => {
    if (o.status !== 'CANCELLED') {
      soldMap[o.productId] = (soldMap[o.productId] || 0) + o.quantity;
    }
  });
  const totalSold = Object.values(soldMap).reduce((a, b) => a + b, 0);

  if (!wallet) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="card p-12 text-center max-w-md mx-auto">
          <div className="text-5xl mb-4">🏪</div>
          <h2 className="font-display text-xl text-white uppercase tracking-wider mb-2">Wallet Required</h2>
          <p className="font-body text-white/40 text-sm mb-6">Connect your wallet to manage your store.</p>
          <button onClick={connectWallet} className="btn-primary w-full">Connect Wallet</button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="section-title">My Store</h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="badge badge-cyan font-mono">{truncate(wallet.address)}</span>
            <span className="font-mono text-xs text-white/30">{wallet.balance} ETH</span>
          </div>
        </div>
        <button onClick={() => { setEditTarget(null); setModalOpen(true); }} className="btn-primary">
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            List New Game
          </span>
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-10">
        <div className="stat-card">
          <div className="font-display text-2xl font-bold neon-text mb-1">{myProducts.length}</div>
          <div className="font-mono text-xs text-white/40 uppercase tracking-widest">Total Listings</div>
        </div>
        <div className="stat-card">
          <div className="font-display text-2xl font-bold text-neon-purple mb-1" style={{ textShadow: '0 0 10px rgba(191,0,255,0.4)' }}>
            {totalSold}
          </div>
          <div className="font-mono text-xs text-white/40 uppercase tracking-widest">Units Sold</div>
        </div>
        <div className="stat-card col-span-2 sm:col-span-1">
          <div className="font-display text-2xl font-bold text-neon-green mb-1" style={{ textShadow: '0 0 10px rgba(0,255,136,0.4)' }}>
            {myProducts.reduce((s, p) => s + p.stock, 0)}
          </div>
          <div className="font-mono text-xs text-white/40 uppercase tracking-widest">Total Stock</div>
        </div>
      </div>

      {/* Products grid */}
      {loading ? (
        <Loader text="Loading your products" />
      ) : myProducts.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="text-5xl mb-4">📦</div>
          <h3 className="font-display text-lg text-white/50 uppercase tracking-wider mb-3">
            No products listed yet
          </h3>
          <p className="font-body text-white/30 text-sm mb-6">
            Start selling by listing your first game on the blockchain.
          </p>
          <button onClick={() => setModalOpen(true)} className="btn-primary">
            List Your First Game
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {myProducts.map((product) => (
            <div key={product.id} className="card overflow-hidden flex flex-col group">
              {/* Image */}
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={product.imageUrl || `https://picsum.photos/seed/${product.id}/400/225`}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  onError={(e) => { e.target.src = `https://picsum.photos/seed/${product.id}/400/225`; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-dark-600 via-transparent to-transparent" />
                <div className="absolute top-2 right-2">
                  {product.stock === 0 ? (
                    <span className="badge badge-red">Out of stock</span>
                  ) : (
                    <span className="badge badge-green">{product.stock} in stock</span>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 p-4 space-y-2">
                <h3 className="font-display font-bold text-white uppercase tracking-wider text-sm truncate">
                  {product.name}
                </h3>
                <p className="font-body text-white/40 text-xs line-clamp-2">{product.description}</p>
                <div className="flex items-center justify-between pt-1">
                  <div>
                    <div className="font-display font-bold text-neon-cyan">{product.price} ETH</div>
                    <div className="font-mono text-[10px] text-white/20">
                      Sold: {soldMap[product.id] || 0} units
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="px-4 pb-4 flex gap-2">
                <button
                  onClick={() => handleEdit(product)}
                  className="btn-primary flex-1 py-2 text-xs"
                >
                  Edit
                </button>
                <button
                  onClick={() => setConfirmId(product.id)}
                  className="btn-danger flex-1 py-2 text-xs"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Modal */}
      <ProductModal
        open={modalOpen}
        onClose={handleModalClose}
        editProduct={editTarget}
      />

      {/* Delete confirm modal */}
      {confirmId && (
        <div className="modal-overlay" onClick={() => setConfirmId(null)}>
          <div className="modal-box max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-bold text-lg text-red-400 uppercase tracking-wider mb-2">
              Delete Product?
            </h3>
            <p className="font-body text-white/50 text-sm mb-6">
              This will permanently remove this product from the marketplace and cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmId(null)} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={() => handleDelete(confirmId)}
                disabled={txLoading}
                className="btn-danger flex-1"
              >
                {txLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
