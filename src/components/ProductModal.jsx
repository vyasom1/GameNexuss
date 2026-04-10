import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const DEFAULT_FORM = {
  name: '',
  description: '',
  price: '',
  stock: '',
  imageUrl: '',
};

export default function ProductModal({ open, onClose, editProduct }) {
  const { addProduct, editProduct: updateProduct, txLoading, wallet, connectWallet } = useApp();
  const [form, setForm] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (editProduct) {
      setForm({
        name: editProduct.name || '',
        description: editProduct.description || '',
        price: editProduct.price || '',
        stock: editProduct.stock || '',
        imageUrl: editProduct.imageUrl || '',
      });
    } else {
      setForm(DEFAULT_FORM);
    }
    setErrors({});
  }, [editProduct, open]);

  if (!open) return null;

  // Show wallet connection prompt if not connected
  if (!wallet) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-box" onClick={(e) => e.stopPropagation()}>
          <div className="text-center p-8">
            <div className="text-5xl mb-4"> wallet</div>
            <h2 className="font-display text-xl text-white uppercase tracking-wider mb-2">Connect Wallet Required</h2>
            <p className="font-body text-white/40 text-sm mb-6">
              You need to connect your wallet to list games on the marketplace.
            </p>
            <button onClick={connectWallet} className="btn-primary w-full mb-3">
              Connect Wallet
            </button>
            <button onClick={onClose} className="btn-secondary w-full">
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.description.trim()) e.description = 'Description is required';
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) e.price = 'Enter a valid price in ETH';
    if (!form.stock || isNaN(Number(form.stock)) || Number(form.stock) < 1) e.stock = 'Enter valid stock quantity';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      if (editProduct) {
        await updateProduct(editProduct.id, {
          ...form,
          price: form.price,
          stock: Number(form.stock),
        });
      } else {
        await addProduct({
          ...form,
          price: form.price,
          stock: Number(form.stock),
        });
      }
      onClose();
    } catch {
      // error already toasted
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/5">
          <div>
            <h2 className="font-display font-bold text-lg tracking-wider neon-text">
              {editProduct ? 'EDIT PRODUCT' : 'LIST NEW GAME'}
            </h2>
            <p className="font-mono text-xs text-white/30 mt-0.5">
              {editProduct ? 'Update product details on-chain' : 'Add your game to the blockchain marketplace'}
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-white/40 hover:text-white transition-colors rounded-lg hover:bg-white/5">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="label">Game Title</label>
            <input
              className={`input-field ${errors.name ? 'border-red-500/50' : ''}`}
              placeholder="e.g. Cyber Odyssey"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <p className="text-red-400 text-xs mt-1 font-mono">{errors.name}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="label">Description</label>
            <textarea
              className={`input-field resize-none h-24 ${errors.description ? 'border-red-500/50' : ''}`}
              placeholder="Describe the game..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            {errors.description && <p className="text-red-400 text-xs mt-1 font-mono">{errors.description}</p>}
          </div>

          {/* Price + Stock */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Price (ETH)</label>
              <input
                type="number"
                step="0.001"
                min="0"
                className={`input-field ${errors.price ? 'border-red-500/50' : ''}`}
                placeholder="0.05"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              {errors.price && <p className="text-red-400 text-xs mt-1 font-mono">{errors.price}</p>}
            </div>
            <div>
              <label className="label">Stock Quantity</label>
              <input
                type="number"
                min="1"
                step="1"
                className={`input-field ${errors.stock ? 'border-red-500/50' : ''}`}
                placeholder="100"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
              />
              {errors.stock && <p className="text-red-400 text-xs mt-1 font-mono">{errors.stock}</p>}
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="label">Cover Image URL</label>
            <input
              className="input-field"
              placeholder="https://example.com/image.jpg"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />
            {form.imageUrl && (
              <img
                src={form.imageUrl}
                alt="preview"
                className="mt-2 w-full h-28 object-cover rounded-lg opacity-70"
                onError={(e) => { e.target.style.display = 'none'; }}
              />
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-danger flex-1" disabled={txLoading}>
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1" disabled={txLoading}>
              {txLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" />
                  Processing...
                </span>
              ) : editProduct ? 'Update Product' : 'List Game'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
