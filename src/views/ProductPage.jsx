import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import BuyersList from '../components/BuyersList';
import ProductModal from '../components/ProductModal';
import Loader from '../components/Loader';
import { getGameData, getProductImage } from '../data/soulsGames';

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, loading, wallet, addToCart, removeProduct, txLoading } = useApp();
  const [qty, setQty] = useState(1);
  const [editOpen, setEditOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [imgError, setImgError] = useState(false);

  const product = useMemo(() => products.find((p) => p.id === Number(id)), [products, id]);
  const gameData = product ? getGameData(product.name) : null;
  const accentColor = gameData?.color || '#00f5ff';
  const imageUrl = imgError
    ? `https://picsum.photos/seed/${id}/616/353`
    : getProductImage(product);

  if (loading) return <Loader text="Loading product" />;

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="text-5xl mb-4">⚔️</div>
        <h2 className="font-display text-2xl text-white/50 uppercase tracking-wider mb-4">Product not found</h2>
        <Link to="/" className="btn-primary">Back to Shop</Link>
      </div>
    );
  }

  const isOwner = wallet?.address?.toLowerCase() === product.owner?.toLowerCase();
  const outOfStock = product.stock === 0;
  const usdEstimate = (Number(product.price) * 2000).toFixed(2);
  const cleanDesc = product.description?.replace(/^\[[^\]]+\]\s*★[\d.]+\s*—\s*/, '') || product.description;

  const handleDelete = async () => {
    await removeProduct(product.id);
    navigate('/');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 font-mono text-xs text-white/30 mb-8">
        <Link to="/" className="hover:text-neon-cyan transition-colors">Shop</Link>
        <span>/</span>
        {gameData?.genre && <><span className="hover:text-white/50 cursor-pointer">{gameData.genre}</span><span>/</span></>}
        <span className="text-white/60 truncate">{product.name}</span>
      </nav>

      {/* Main section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-12">

        {/* Left — Image */}
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden bg-dark-600" style={{ border: `1px solid ${accentColor}30`, boxShadow: `0 0 40px ${accentColor}15` }}>
            <div style={{ aspectRatio: '16/9' }}>
              <img
                src={imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
              />
            </div>
            {/* Rating overlay */}
            {gameData?.rating && (
              <div className="absolute top-3 right-3 px-3 py-1 rounded-lg font-display font-bold text-sm"
                style={{ background: 'rgba(0,0,0,0.75)', border: `1px solid ${accentColor}40`, color: '#fbbf24' }}>
                ★ {gameData.rating} / 10
              </div>
            )}
          </div>

          {/* Game meta card */}
          {gameData && (
            <div className="card p-4 grid grid-cols-2 gap-3">
              <div>
                <div className="label">Developer</div>
                <div className="font-body text-sm text-white/70">{gameData.developer}</div>
              </div>
              <div>
                <div className="label">Release Year</div>
                <div className="font-body text-sm text-white/70">{gameData.year}</div>
              </div>
              <div>
                <div className="label">Genre</div>
                <div className="font-body text-sm" style={{ color: accentColor }}>{gameData.genre}</div>
              </div>
              <div>
                <div className="label">Platforms</div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {gameData.platform.map((p) => (
                    <span key={p} className="font-mono text-[9px] px-1.5 py-0.5 rounded"
                      style={{ background: `${accentColor}10`, border: `1px solid ${accentColor}20`, color: `${accentColor}bb` }}>
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <div className="col-span-2">
                <div className="label">Tags</div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {gameData.tags.map((t) => (
                    <span key={t} className="font-mono text-[9px] text-white/30 bg-white/5 px-1.5 py-0.5 rounded">{t}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Seller */}
          <div className="card px-4 py-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-neon-purple/10 border border-neon-purple/20 flex items-center justify-center flex-shrink-0">
              <svg className="w-4 h-4 text-neon-purple" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div className="min-w-0">
              <div className="font-mono text-[10px] text-white/30 uppercase tracking-widest">Seller</div>
              <div className="font-mono text-xs text-white/60 truncate">{product.owner}</div>
            </div>
          </div>
        </div>

        {/* Right — Details */}
        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {outOfStock ? (
                <span className="badge badge-red">Out of Stock</span>
              ) : product.stock < 10 ? (
                <span className="badge badge-yellow">Only {product.stock} left</span>
              ) : (
                <span className="badge badge-green">{product.stock} in stock</span>
              )}
              {isOwner && <span className="badge badge-purple">Your listing</span>}
              {gameData?.genre && (
                <span className="badge text-[10px]" style={{ background: `${accentColor}20`, border: `1px solid ${accentColor}40`, color: accentColor }}>
                  {gameData.genre}
                </span>
              )}
            </div>

            <h1 className="font-display font-black text-3xl md:text-5xl uppercase tracking-wider mb-1 leading-tight"
              style={{ color: accentColor, textShadow: `0 0 30px ${accentColor}30` }}>
              {product.name}
            </h1>
          </div>

          {/* Price card */}
          <div className="card p-5" style={{ borderColor: `${accentColor}30` }}>
            <div className="font-display font-bold text-4xl mb-1" style={{ color: accentColor }}>
              {product.price} <span className="text-2xl opacity-60">ETH</span>
            </div>
            <div className="font-mono text-sm text-white/30">≈ ${usdEstimate} USD</div>
          </div>

          {/* Description */}
          <div>
            <div className="label">About This Game</div>
            <p className="font-body text-white/60 leading-relaxed">{cleanDesc}</p>
          </div>

          {/* Quantity selector */}
          {!outOfStock && !isOwner && (
            <div>
              <div className="label">Quantity</div>
              <div className="flex items-center gap-3">
                <button onClick={() => setQty(Math.max(1, qty - 1))}
                  className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white flex items-center justify-center transition-all text-xl">
                  −
                </button>
                <span className="font-display font-bold text-xl text-white w-8 text-center">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock, qty + 1))}
                  className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white flex items-center justify-center transition-all text-xl">
                  +
                </button>
                <span className="font-mono text-xs text-white/30 ml-1">
                  Total: <span style={{ color: accentColor }}>{(Number(product.price) * qty).toFixed(4)} ETH</span>
                </span>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3">
            {!isOwner && !outOfStock && (
              <button onClick={() => addToCart(product, qty)} className="btn-primary flex-1 min-w-[140px]">
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  Add to Cart
                </span>
              </button>
            )}
            {!isOwner && (
              <button onClick={() => navigate(`/chat?peer=${product.owner}`)} className="btn-secondary flex-1 min-w-[140px]">
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Chat Seller
                </span>
              </button>
            )}
            {isOwner && (
              <>
                <button onClick={() => setEditOpen(true)} className="btn-primary flex-1 min-w-[120px]">Edit</button>
                <button onClick={() => setConfirmDelete(true)} className="btn-danger flex-1 min-w-[120px]">Delete</button>
              </>
            )}
          </div>

          {!wallet && (
            <p className="font-mono text-xs text-white/30 text-center border border-white/5 rounded-lg py-3">
              Connect your wallet to purchase this game
            </p>
          )}
        </div>
      </div>

      {/* Purchase history */}
      <section>
        <h2 className="font-display text-xl font-bold text-white uppercase tracking-wider mb-6">Purchase History</h2>
        <BuyersList productId={product.id} />
      </section>

      <ProductModal open={editOpen} onClose={() => setEditOpen(false)} editProduct={product} />

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(false)}>
          <div className="modal-box max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display font-bold text-lg text-red-400 uppercase tracking-wider mb-2">Delete Product?</h3>
            <p className="font-body text-white/50 text-sm mb-6">
              This will permanently remove <strong className="text-white">{product.name}</strong> from the marketplace.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmDelete(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleDelete} disabled={txLoading} className="btn-danger flex-1">
                {txLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
