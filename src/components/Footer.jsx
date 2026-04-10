import React from 'react';
import { Link } from 'react-router-dom';

const LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Shop', path: '/' },
  { label: 'Orders', path: '/orders' },
  { label: 'Chat', path: '/chat' },
  { label: 'Stats', path: '/stats' },
];

export default function Footer() {
  return (
    <footer className="bg-dark-800 border-t border-neon-cyan/10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 rounded-lg bg-neon-cyan/10 border border-neon-cyan/30 flex items-center justify-center">
                <svg className="w-5 h-5 text-neon-cyan" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M21 6.5l-4-4-8.5 8.5-1.5 5 5-1.5L21 6.5zM3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25z"/>
                </svg>
              </div>
              <span className="font-display font-bold text-lg tracking-widest neon-text">
                GAME<span className="text-neon-purple">NEXUS</span>
              </span>
            </div>
            <p className="font-body text-white/40 text-sm leading-relaxed max-w-xs">
              Decentralized Game Marketplace — buy, sell, and trade games directly on the blockchain.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-display text-xs tracking-widest uppercase text-neon-cyan/60 mb-4">Navigation</h4>
            <ul className="space-y-2">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    to={l.path}
                    className="font-body text-sm text-white/40 hover:text-neon-cyan transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech */}
          <div>
            <h4 className="font-display text-xs tracking-widest uppercase text-neon-cyan/60 mb-4">Built With</h4>
            <div className="flex flex-wrap gap-2">
              {['React', 'Solidity', 'Hardhat', 'Ethers.js', 'Tailwind CSS', 'CometChat'].map((t) => (
                <span key={t} className="badge badge-cyan text-[10px]">{t}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-mono text-xs text-white/20">
            © {new Date().getFullYear()} GameNexus. All rights reserved.
          </p>

          {/* Powered by Ethereum badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-neon-purple/5 border border-neon-purple/20">
            <svg className="w-4 h-4 text-neon-purple" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11.944 17.97L4.58 13.62 11.943 24l7.37-10.38-7.372 4.35h.003zM12.056 0L4.69 12.223l7.365 4.354 7.365-4.35L12.056 0z"/>
            </svg>
            <span className="font-mono text-xs text-neon-purple">Powered by Ethereum</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
