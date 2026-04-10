import React from 'react';

export default function CartItem({ item, onUpdate, onRemove }) {
  const { product, quantity } = item;
  const subtotal = (Number(product.price) * quantity).toFixed(4);

  return (
    <div className="card p-4 flex items-center gap-4">
      {/* Image */}
      <div className="w-20 h-14 rounded-lg overflow-hidden flex-shrink-0 bg-dark-500">
        <img
          src={product.imageUrl || `https://picsum.photos/seed/${product.id}/160/112`}
          alt={product.name}
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = `https://picsum.photos/seed/${product.id}/160/112`; }}
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h4 className="font-display font-bold text-white text-sm uppercase tracking-wider truncate">
          {product.name}
        </h4>
        <div className="font-mono text-xs text-neon-cyan mt-0.5">{product.price} ETH / unit</div>
      </div>

      {/* Qty stepper */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={() => onUpdate(product.id, quantity - 1)}
          className="w-7 h-7 rounded-md bg-white/5 border border-white/10 text-white/60
                     hover:bg-neon-cyan/10 hover:border-neon-cyan/30 hover:text-neon-cyan
                     flex items-center justify-center transition-all text-lg leading-none"
        >
          −
        </button>
        <span className="font-display font-bold text-sm text-white w-6 text-center">{quantity}</span>
        <button
          onClick={() => onUpdate(product.id, quantity + 1)}
          disabled={quantity >= product.stock}
          className="w-7 h-7 rounded-md bg-white/5 border border-white/10 text-white/60
                     hover:bg-neon-cyan/10 hover:border-neon-cyan/30 hover:text-neon-cyan
                     flex items-center justify-center transition-all text-lg leading-none
                     disabled:opacity-30 disabled:cursor-not-allowed"
        >
          +
        </button>
      </div>

      {/* Subtotal */}
      <div className="text-right flex-shrink-0 hidden sm:block w-24">
        <div className="font-display font-bold text-neon-cyan text-sm">{subtotal} ETH</div>
        <div className="font-mono text-[10px] text-white/30">subtotal</div>
      </div>

      {/* Remove */}
      <button
        onClick={() => onRemove(product.id)}
        className="p-2 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all flex-shrink-0"
        title="Remove"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
    </div>
  );
}
