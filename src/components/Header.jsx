import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const truncate = (addr) => addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '';

const NAV_ITEMS = [
  { label: 'Shop', path: '/' },
  { label: 'Orders', path: '/orders' },
  { label: 'My Store', path: '/seller' },
  { label: 'Stats', path: '/stats' },
  { label: 'Chat', path: '/chat' },
];

export default function Header() {
  const { wallet, connectWallet, cartCount, disconnectWallet } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [walletDropdownOpen, setWalletDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setWalletDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-dark-800/90 backdrop-blur-lg border-b border-neon-cyan/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center
                            group-hover:border-neon-cyan group-hover:shadow-neon transition-all">
              <svg className="w-5 h-5 text-neon-cyan" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 6.5l-4-4-8.5 8.5-1.5 5 5-1.5L21 6.5zM3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"/>
              </svg>
            </div>
            <span className="font-display font-bold text-lg tracking-widest neon-text hidden sm:block">
              GAME<span className="text-neon-purple">NEXUS</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`font-display text-xs tracking-widest uppercase px-4 py-2 rounded-lg transition-all
                  ${location.pathname === item.path
                    ? 'text-neon-cyan bg-neon-cyan/10 border border-neon-cyan/20'
                    : 'text-white/50 hover:text-white hover:bg-white/5'
                  }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right section */}
          <div className="flex items-center gap-3">
            {/* Cart */}
            <Link
              to="/cart"
              className="relative p-2 rounded-lg text-white/60 hover:text-neon-cyan hover:bg-neon-cyan/5 transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-neon-cyan text-dark-900
                                 rounded-full text-[10px] font-display font-bold flex items-center justify-center min-w-[18px]">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Wallet */}
            {wallet ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setWalletDropdownOpen(!walletDropdownOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neon-cyan/5 border border-neon-cyan/20 hover:bg-neon-cyan/10 transition-all cursor-pointer"
                >
                  <div className="w-2 h-2 rounded-full bg-neon-green animate-pulse-slow" />
                  <span className="font-mono text-xs text-neon-cyan hidden sm:block">
                    {truncate(wallet.address)}
                  </span>
                  <span className="font-mono text-xs text-white/40 hidden lg:block">
                    {Number(wallet.balance).toFixed(3)} ETH
                  </span>
                  <svg 
                    className={`w-3 h-3 text-neon-cyan/60 transition-transform ${walletDropdownOpen ? 'rotate-180' : ''}`}
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {walletDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-dark-700 border border-neon-cyan/20 rounded-lg shadow-lg overflow-hidden animate-fadeIn">
                    <div className="py-1">
                      <button
                        onClick={() => {
                          setWalletDropdownOpen(false);
                          // View Account functionality (optional for now)
                          console.log('View account:', wallet.address);
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-mono text-white/80 hover:bg-neon-cyan/10 hover:text-neon-cyan transition-all flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        View Account
                      </button>
                      <div className="border-t border-white/5 my-1"></div>
                      <button
                        onClick={async () => {
                          setWalletDropdownOpen(false);
                          await disconnectWallet();
                        }}
                        className="w-full px-4 py-2 text-left text-xs font-mono text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all flex items-center gap-2"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Log Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button onClick={connectWallet} className="btn-primary py-2 px-4 text-xs">
                Connect Wallet
              </button>
            )}

            {/* Mobile menu */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden p-2 text-white/60 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <div className="md:hidden border-t border-white/5 py-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMenuOpen(false)}
                className={`block font-display text-xs tracking-widest uppercase px-4 py-2.5 rounded-lg transition-all
                  ${location.pathname === item.path
                    ? 'text-neon-cyan bg-neon-cyan/10'
                    : 'text-white/50 hover:text-white'
                  }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
