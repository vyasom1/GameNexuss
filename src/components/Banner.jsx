import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const FEATURED = [
  {
    title: 'ELDEN RING',
    subtitle: 'Open-World Action RPG · FromSoftware × George R.R. Martin',
    desc: 'Rise, Tarnished. Journey through the shattered Lands Between, face demigod bosses, and claim the Elden Ring to become the Elden Lord.',
    badge: 'GAME OF THE YEAR',
    badgeColor: '#c9a84c',
    price: '0.08 ETH',
    rating: '9.5',
    img: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/capsule_616x353.jpg',
    bg: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/ss_e80a907c2560f27f9a013f2a6b33f07c2e8bb168.1920x1080.jpg',
  },
  {
    title: 'SEKIRO',
    subtitle: 'Shadows Die Twice · Sengoku Japan',
    desc: 'Master the art of the blade as a resurrected shinobi. Posture, precision, and resurrection — death is not the end in this brutal samurai epic.',
    badge: 'GOTY 2019',
    badgeColor: '#ef4444',
    price: '0.06 ETH',
    rating: '9.3',
    img: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/814380/capsule_616x353.jpg',
    bg: 'https://cdn.cloudflare.steamstatic.com/steam/apps/814380/ss_c5b0e959a37e5060778e1ff1aa1ab6d14fcf1e2c.1920x1080.jpg',
  },
  {
    title: 'BLOODBORNE',
    subtitle: 'Gothic Horror Action RPG · PS Exclusive',
    desc: 'Hunt your nightmares through cursed Yharnam. Every insight reveals deeper cosmic horror. The city bleeds, and so will you.',
    badge: 'CULT CLASSIC',
    badgeColor: '#b45309',
    price: '0.07 ETH',
    rating: '9.4',
    img: 'https://image.api.playstation.com/vulcan/ap/rnd/202010/2618/mADhehFDnSDisFGRF3hbvJDQ.png',
    bg: 'https://image.api.playstation.com/vulcan/ap/rnd/202010/2618/mADhehFDnSDisFGRF3hbvJDQ.png',
  },
  {
    title: 'DARK SOULS III',
    subtitle: 'The Fire Fades · Final Chapter',
    desc: 'Link the Fire or usher in the Age of Dark. Face the most epic bosses in the Souls trilogy in this stunning conclusion to the series.',
    badge: 'CRITICALLY ACCLAIMED',
    badgeColor: '#ff6b2b',
    price: '0.05 ETH',
    rating: '9.1',
    img: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/374320/capsule_616x353.jpg',
    bg: 'https://cdn.cloudflare.steamstatic.com/steam/apps/374320/ss_23630c29da3e1f59d4f1cb4c3f5c897b5f7b7399.1920x1080.jpg',
  },
];

export default function Banner() {
  const [idx, setIdx] = useState(0);
  const [fading, setFading] = useState(false);

  const goTo = (i) => {
    if (i === idx) return;
    setFading(true);
    setTimeout(() => {
      setIdx(i);
      setFading(false);
    }, 300);
  };

  useEffect(() => {
    const t = setInterval(() => {
      goTo((idx + 1) % FEATURED.length);
    }, 6000);
    return () => clearInterval(t);
  }, [idx]);

  const slide = FEATURED[idx];
  const ac = slide.badgeColor;

  return (
    <section className="relative overflow-hidden rounded-2xl bg-dark-700 border border-white/5 min-h-[380px] flex items-end">

      {/* Background image with blur */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ opacity: fading ? 0 : 1 }}
      >
        <img
          src={slide.bg}
          alt=""
          className="w-full h-full object-cover"
          style={{ filter: 'brightness(0.25) saturate(1.2)' }}
          onError={(e) => { e.target.src = slide.img; }}
        />
        <div className="absolute inset-0" style={{
          background: `linear-gradient(135deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.7) 50%, ${ac}15 100%)`
        }} />
      </div>

      {/* Scanlines */}
      <div className="absolute inset-0 opacity-20 pointer-events-none"
        style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.05) 2px, rgba(0,0,0,0.05) 4px)' }}
      />

      {/* Content */}
      <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-5 gap-6 p-8 md:p-12">

        {/* Left — text */}
        <div className="lg:col-span-3 flex flex-col justify-end">
          <div className="transition-all duration-300" style={{ opacity: fading ? 0 : 1, transform: fading ? 'translateY(10px)' : 'translateY(0)' }}>
            <div className="flex items-center gap-3 mb-3">
              <span className="font-display text-xs px-2.5 py-1 rounded tracking-widest uppercase font-bold"
                style={{ background: `${ac}25`, border: `1px solid ${ac}50`, color: ac }}>
                {slide.badge}
              </span>
              <span className="font-mono text-xs text-white/30">★ {slide.rating} / 10</span>
              <span className="font-mono text-xs" style={{ color: `${ac}90` }}>FromSoftware</span>
            </div>

            <h1 className="font-display font-black text-5xl md:text-7xl tracking-widest mb-2 uppercase leading-none"
              style={{ color: ac, textShadow: `0 0 40px ${ac}40` }}>
              {slide.title}
            </h1>

            <p className="font-display text-white/50 text-xs tracking-widest uppercase mb-3">
              {slide.subtitle}
            </p>

            <p className="font-body text-white/55 text-sm leading-relaxed max-w-lg mb-6">
              {slide.desc}
            </p>

            <div className="flex items-center gap-4">
              <Link to="/" className="font-display text-sm font-semibold tracking-wider uppercase px-6 py-2.5 rounded-lg transition-all"
                style={{ background: `${ac}20`, border: `1px solid ${ac}50`, color: ac }}>
                Buy Now — {slide.price}
              </Link>
              <button 
                onClick={() => {
                  const element = document.querySelector('[data-game-library]');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="font-display text-xs text-white/40 hover:text-white/70 tracking-widest uppercase transition-colors"
              >
                Browse All Games
              </button>
            </div>
          </div>
        </div>

        {/* Right — cover art */}
        <div className="lg:col-span-2 flex items-end justify-center lg:justify-end">
          <div
            className="relative rounded-xl overflow-hidden transition-all duration-300"
            style={{
              width: '200px', height: '113px',
              boxShadow: `0 0 40px ${ac}30, 0 20px 60px rgba(0,0,0,0.8)`,
              opacity: fading ? 0 : 1,
              transform: fading ? 'scale(0.95)' : 'scale(1)',
            }}
          >
            <img src={slide.img} alt={slide.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 rounded-xl" style={{ border: `1px solid ${ac}30` }} />
          </div>
        </div>
      </div>

      {/* Slide dots */}
      <div className="absolute bottom-4 right-4 flex gap-2 z-10">
        {FEATURED.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className="transition-all duration-300"
            style={{
              width: i === idx ? '24px' : '8px',
              height: '4px',
              borderRadius: '2px',
              background: i === idx ? ac : 'rgba(255,255,255,0.2)',
            }}
          />
        ))}
      </div>

      {/* Slide counter */}
      <div className="absolute top-4 right-4 font-mono text-xs text-white/20 z-10">
        {String(idx + 1).padStart(2, '0')} / {String(FEATURED.length).padStart(2, '0')}
      </div>
    </section>
  );
}
