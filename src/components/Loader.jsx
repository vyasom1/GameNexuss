import React from 'react';

export default function Loader({ fullscreen = false, text = 'Loading...' }) {
  const inner = (
    <div className="flex flex-col items-center justify-center gap-4">
      {/* Neon ring spinner */}
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-2 border-neon-cyan/10" />
        <div
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-neon-cyan"
          style={{ animation: 'spin 0.8s linear infinite' }}
        />
        <div
          className="absolute inset-1 rounded-full border-2 border-transparent border-t-neon-purple"
          style={{ animation: 'spin 1.2s linear infinite reverse' }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse-slow" />
        </div>
      </div>

      {text && (
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-xs text-white/40 uppercase tracking-widest">{text}</span>
          <span className="flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="w-1 h-1 rounded-full bg-neon-cyan/60"
                style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
              />
            ))}
          </span>
        </div>
      )}
    </div>
  );

  if (fullscreen) {
    return (
      <div className="fixed inset-0 bg-dark-900/90 backdrop-blur-sm z-50 flex items-center justify-center">
        {inner}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-16">
      {inner}
    </div>
  );
}
