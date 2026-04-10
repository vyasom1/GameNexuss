import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getGameData, getProductImage } from '../data/soulsGames';
import { purchaseGame, checkWalletConnection, requestAccountAccess, switchToLocalhost } from '../blockchain/web3Transaction';

export default function ProductCard({ product }) {
  const { addToCart, wallet, connectWallet } = useApp();
  const [imgError, setImgError] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const isOwner = wallet?.address?.toLowerCase() === product.owner?.toLowerCase();
  const outOfStock = product.stock === 0;
  const gameData = getGameData(product.name);
  const imageUrl = imgError
    ? `https://picsum.photos/seed/${product.id}/616/353`
    : getProductImage(product);

  const genreMatch = product.description?.match(/^\[([^\]]+)\]/);
  const ratingMatch = product.description?.match(/★([\d.]+)/);
  const displayGenre = gameData?.genre || (genreMatch ? genreMatch[1] : null);
  const displayRating = gameData?.rating || (ratingMatch ? parseFloat(ratingMatch[1]) : null);
  const accentColor = gameData?.color || '#00f5ff';

  const cleanDesc = product.description?.replace(/^\[[^\]]+\]\s*×[\d.]+\s*â\s*/, '') || product.description;

  const handleBuyNow = async () => {
    if (isProcessing) return;
    
    setIsProcessing(true);
    
    try {
      // Check if wallet is connected
      if (!wallet) {
        await connectWallet();
        return;
      }

      // Switch to localhost network if needed
      await switchToLocalhost();
      
      // Check wallet connection again
      const connectedAddress = await checkWalletConnection();
      
      // Create game object for transaction
      const gameData = {
        id: product.id,
        name: product.name,
        price: product.price,
        image: imageUrl
      };
      
      // Execute purchase transaction
      const result = await purchaseGame(gameData, connectedAddress);
      
      if (result.success) {
        // Update local state (you might want to add this to context)
        console.log('Purchase successful:', result);
        
        // You could add the order to local storage or context here
        const order = {
          id: result.transactionHash,
          game: gameData,
          price: product.price,
          timestamp: Date.now(),
          status: 'completed',
          transactionHash: result.transactionHash
        };
        
        // Store in localStorage for order history
        const existingOrders = JSON.parse(localStorage.getItem('orders') || '[]');
        existingOrders.push(order);
        localStorage.setItem('orders', JSON.stringify(existingOrders));
        
        // Show success message
        toast.success(`Successfully purchased ${product.name}! Transaction: ${result.transactionHash.slice(0, 10)}...`);
      }
      
    } catch (error) {
      console.error('Purchase failed:', error);
      // Error is already handled in the purchaseGame function with toast notifications
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="card flex flex-col overflow-hidden group relative">

      {/* Image container */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '16/9' }}>
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={() => setImgError(true)}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-600 via-dark-600/20 to-transparent" />
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: `linear-gradient(135deg, ${accentColor}18 0%, transparent 60%)` }}
        />

        {/* Top badges */}
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            {isOwner && <span className="badge badge-purple text-[10px]">YOUR LISTING</span>}
            {displayGenre && (
              <span className="badge text-[10px]" style={{ background: `${accentColor}20`, border: `1px solid ${accentColor}40`, color: accentColor }}>
                {displayGenre}
              </span>
            )}
          </div>
          <div className="flex flex-col items-end gap-1">
            {outOfStock ? (
              <span className="badge badge-red text-[10px]">OUT OF STOCK</span>
            ) : product.stock < 10 ? (
              <span className="badge badge-yellow text-[10px]">ONLY {product.stock} LEFT</span>
            ) : (
              <span className="badge badge-green text-[10px]">{product.stock} IN STOCK</span>
            )}
            {displayRating && (
              <span className="badge text-[10px]" style={{ background: 'rgba(0,0,0,0.65)', border: '1px solid rgba(255,255,255,0.1)', color: '#fbbf24' }}>
                ★ {displayRating}
              </span>
            )}
          </div>
        </div>

        {/* Developer + year */}
        {gameData?.developer && (
          <div className="absolute bottom-2 left-2">
            <span className="font-mono text-[9px] text-white/40 bg-black/60 px-2 py-0.5 rounded backdrop-blur-sm">
              {gameData.developer} · {gameData.year}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4">
        <Link to={`/product/${product.id}`} className="group/title">
          <h3 className="font-display font-bold text-white group-hover/title:text-neon-cyan tracking-wider transition-colors line-clamp-1 uppercase text-sm mb-1">
            {product.name}
          </h3>
        </Link>

        <p className="text-white/45 text-xs font-body line-clamp-2 flex-1 mb-3 leading-relaxed">
          {cleanDesc}
        </p>

        {/* Tags */}
        {gameData?.tags && (
          <div className="flex flex-wrap gap-1 mb-2">
            {gameData.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="font-mono text-[9px] text-white/30 bg-white/5 px-1.5 py-0.5 rounded">
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Platforms */}
        {gameData?.platform && (
          <div className="flex gap-1 mb-3">
            {gameData.platform.slice(0, 4).map((p) => (
              <span key={p} className="font-mono text-[9px] px-1.5 py-0.5 rounded"
                style={{ background: `${accentColor}10`, border: `1px solid ${accentColor}20`, color: `${accentColor}bb` }}>
                {p}
              </span>
            ))}
          </div>
        )}

        {/* Price + Actions */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-white/5">
          <div>
            <div className="font-display font-bold text-lg" style={{ color: accentColor }}>
              {product.price} <span className="text-sm opacity-70">ETH</span>
            </div>
            <div className="font-mono text-[10px] text-white/25">
              ≈ ${(Number(product.price) * 2000).toFixed(2)} USD
            </div>
          </div>

          <div className="flex gap-2">
            <Link
              to={`/product/${product.id}`}
              className="p-2 rounded-lg text-white/40 hover:text-white border border-white/10 hover:border-white/30 transition-all"
              title="View details"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </Link>
            {!outOfStock && !isOwner && (
              <>
                <button
                  onClick={() => addToCart(product)}
                  className="p-2 rounded-lg border transition-all"
                  style={{ background: `${accentColor}15`, borderColor: `${accentColor}40`, color: accentColor }}
                  title="Add to cart"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={isProcessing}
                  className="px-3 py-2 rounded-lg font-display text-xs font-bold tracking-wider uppercase transition-all border"
                  style={{
                    background: isProcessing ? 'rgba(255,255,255,0.1)' : `${accentColor}20`,
                    borderColor: isProcessing ? 'rgba(255,255,255,0.2)' : `${accentColor}50`,
                    color: isProcessing ? 'rgba(255,255,255,0.5)' : accentColor,
                    cursor: isProcessing ? 'not-allowed' : 'pointer'
                  }}
                  title="Buy now with Web3 transaction"
                >
                  {isProcessing ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      PROCESSING...
                    </span>
                  ) : (
                    'BUY NOW'
                  )}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
