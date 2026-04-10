import React, { useState, useMemo } from 'react';
import Banner from '../components/Banner';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';
import ShopStats from '../components/ShopStats';
import Loader from '../components/Loader';
import { useApp } from '../context/AppContext';
import { getGameData } from '../data/soulsGames';
import gamesCatalog from '../data/gamesCatalog.json';

const GENRE_FILTERS = ['All', 'Action RPG', 'Action Adventure', 'Mech Action', 'DLC / Expansion', 'Bundles'];

function SkeletonCard() {
  return (
    <div className="card overflow-hidden animate-pulse">
      <div className="bg-white/5" style={{ aspectRatio: '16/9' }} />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-white/5 rounded w-3/4" />
        <div className="h-3 bg-white/5 rounded w-full" />
        <div className="h-3 bg-white/5 rounded w-2/3" />
        <div className="flex gap-1 mt-1">
          <div className="h-4 bg-white/5 rounded w-12" />
          <div className="h-4 bg-white/5 rounded w-12" />
          <div className="h-4 bg-white/5 rounded w-10" />
        </div>
        <div className="flex justify-between items-center pt-2">
          <div className="h-5 bg-white/5 rounded w-20" />
          <div className="h-8 bg-white/5 rounded w-16" />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const { products, loading, wallet, refreshProducts } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');
  const [genreFilter, setGenreFilter] = useState('All');

  // Use games catalog for display, but maintain blockchain products for transactions
  const displayProducts = useMemo(() => {
    // Map catalog games to numerical IDs that match deployed contract products
    const catalogProducts = gamesCatalog.map((game, index) => ({
      id: index + 1, // Use numerical ID (1-12) to match deployed contract products
      slug: game.id, // Keep the original slug for reference
      name: game.name,
      description: game.description,
      price: game.price,
      stock: 100, // Default stock for catalog games
      owner: '0x0000000000000000000000000000000000000000', // Marketplace owner
      imageUrl: game.image,
      exists: true
    }));
    
    // Merge with blockchain products if available
    const blockchainProducts = products.length > 0 ? products : catalogProducts;
    return blockchainProducts;
  }, [products]);

  const filtered = useMemo(() => {
    let list = [...displayProducts];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
      );
    }

    // Genre filter
    if (genreFilter !== 'All') {
      list = list.filter((p) => {
        const gd = getGameData(p.name);
        const genre = gd?.genre || p.description?.match(/^\[([^\]]+)\]/)?.[1] || '';
        if (genreFilter === 'DLC / Expansion') return genre.toLowerCase().includes('dlc') || genre.toLowerCase().includes('expansion');
        if (genreFilter === 'Bundles') return genre.toLowerCase().includes('bundle');
        return genre.toLowerCase().includes(genreFilter.toLowerCase());
      });
    }

    // Sort
    if (sort === 'price-asc') list.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sort === 'price-desc') list.sort((a, b) => Number(b.price) - Number(a.price));
    else if (sort === 'stock-desc') list.sort((a, b) => b.stock - a.stock);
    else if (sort === 'stock-asc') list.sort((a, b) => a.stock - b.stock);
    else if (sort === 'rating-desc') {
      list.sort((a, b) => {
        const ra = getGameData(a.name)?.rating || 0;
        const rb = getGameData(b.name)?.rating || 0;
        return rb - ra;
      });
    }

    return list;
  }, [products, search, sort, genreFilter]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">

      {/* Hero Banner */}
      <Banner />

      {/* Stats */}
      <section>
        <h2 className="section-title mb-6">Platform Stats</h2>
        <ShopStats />
      </section>

      {/* Game Library */}
      <section data-game-library>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="section-title">Game Library</h2>
            <p className="font-mono text-xs text-white/30 mt-1">FromSoftware Souls Series - All titles on-chain ({displayProducts.length} games loaded)</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            {/* Search */}
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                className="input-field pl-9 py-2 text-sm w-44"
                placeholder="Search Souls..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {/* Sort */}
            <select
              className="input-field py-2 text-sm w-44 cursor-pointer"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="default">Default order</option>
              <option value="rating-desc">Highest rated</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="stock-desc">Most in stock</option>
              <option value="stock-asc">Low stock first</option>
            </select>
            <button
              onClick={refreshProducts}
              className="btn-primary py-2 px-4 text-xs"
              title="Refresh games from blockchain"
            >
              Refresh
            </button>
          </div>
        </div>

        {/* Genre filter tabs */}
        <div className="flex gap-2 flex-wrap mb-6 border-b border-white/5 pb-4">
          {GENRE_FILTERS.map((g) => (
            <button
              key={g}
              onClick={() => setGenreFilter(g)}
              className={`font-display text-xs tracking-widest uppercase px-3 py-1.5 rounded-lg transition-all
                ${genreFilter === g
                  ? 'bg-neon-cyan/15 text-neon-cyan border border-neon-cyan/40'
                  : 'text-white/30 border border-white/10 hover:text-white/60 hover:border-white/20'
                }`}
            >
              {g}
            </button>
          ))}
          {(search || genreFilter !== 'All') && (
            <button
              onClick={() => { setSearch(''); setGenreFilter('All'); }}
              className="font-mono text-xs text-red-400/60 hover:text-red-400 px-2 transition-colors ml-auto"
            >
              ✕ Clear filters
            </button>
          )}
        </div>

        {/* Products grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-4xl mb-3">⚔️</div>
            <p className="font-display text-white/50 uppercase tracking-wider text-sm">
              {search ? `No Souls games match "${search}"` : 'No games in this category'}
            </p>
            <button onClick={() => { setSearch(''); setGenreFilter('All'); }} className="btn-primary mt-4 text-xs">
              Show all games
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {/* Result count */}
        {!loading && displayProducts.length > 0 && (
          <p className="font-mono text-xs text-white/20 mt-4 text-right">
            Showing {filtered.length} of {displayProducts.length} titles
            {genreFilter !== 'All' && ` · ${genreFilter}`}
          </p>
        )}
      </section>

      {/* Floating "+ List Game" button */}
      <button
        onClick={() => setModalOpen(true)}
        className="fixed bottom-8 right-8 z-30 flex items-center gap-2 btn-primary px-5 py-3 shadow-neon text-sm rounded-xl"
        title="List a new game"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        List Game
      </button>

      <ProductModal open={modalOpen} onClose={() => setModalOpen(false)} editProduct={null} />
    </main>
  );
}
