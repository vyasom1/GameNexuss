/**
 * FromSoftware / Souls series game catalogue.
 * Images sourced from official Steam CDN and PlayStation CDN.
 * Used to enrich blockchain product data with correct cover art.
 */

export const SOULS_GAMES = [
  {
    name: 'Elden Ring',
    genre: 'Action RPG',
    developer: 'FromSoftware',
    year: 2022,
    rating: 9.5,
    platform: ['PC', 'PS5', 'PS4', 'Xbox'],
    imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/capsule_616x353.jpg',
    coverUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_600x900.jpg',
    tags: ['Open World', 'Dark Fantasy', 'Multiplayer', 'Difficult'],
    color: '#c9a84c',
  },
  {
    name: 'Dark Souls III',
    genre: 'Action RPG',
    developer: 'FromSoftware',
    year: 2016,
    rating: 9.1,
    platform: ['PC', 'PS4', 'Xbox One'],
    imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/374320/capsule_616x353.jpg',
    coverUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/374320/library_600x900.jpg',
    tags: ['Dark Fantasy', 'PvP', 'Co-op', 'Difficult'],
    color: '#ff6b2b',
  },
  {
    name: 'Dark Souls: Remastered',
    genre: 'Action RPG',
    developer: 'FromSoftware',
    year: 2018,
    rating: 8.8,
    platform: ['PC', 'PS4', 'Xbox One', 'Switch'],
    imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/570940/capsule_616x353.jpg',
    coverUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/570940/library_600x900.jpg',
    tags: ['Classic', 'Dark Fantasy', 'PvP', 'Difficult'],
    color: '#8b5cf6',
  },
  {
    name: 'Dark Souls II: Scholar of the First Sin',
    genre: 'Action RPG',
    developer: 'FromSoftware',
    year: 2015,
    rating: 8.2,
    platform: ['PC', 'PS4', 'Xbox One'],
    imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/335300/capsule_616x353.jpg',
    coverUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/335300/library_600x900.jpg',
    tags: ['Dark Fantasy', 'PvP', 'Co-op'],
    color: '#6b7280',
  },
  {
    name: 'Sekiro: Shadows Die Twice',
    genre: 'Action Adventure',
    developer: 'FromSoftware',
    year: 2019,
    rating: 9.3,
    platform: ['PC', 'PS4', 'Xbox One'],
    imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/814380/capsule_616x353.jpg',
    coverUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/814380/library_600x900.jpg',
    tags: ['Samurai', 'Stealth', 'Single-player', 'Brutal'],
    color: '#ef4444',
  },
  {
    name: 'Bloodborne',
    genre: 'Action RPG',
    developer: 'FromSoftware',
    year: 2015,
    rating: 9.4,
    platform: ['PS4', 'PS5'],
    imageUrl: 'https://image.api.playstation.com/vulcan/ap/rnd/202010/2618/mADhehFDnSDisFGRF3hbvJDQ.png',
    coverUrl: 'https://image.api.playstation.com/vulcan/ap/rnd/202010/2618/mADhehFDnSDisFGRF3hbvJDQ.png',
    tags: ['Gothic Horror', 'Cosmic Horror', 'PS Exclusive'],
    color: '#b45309',
  },
  {
    name: "Demon's Souls",
    genre: 'Action RPG',
    developer: 'FromSoftware / Bluepoint',
    year: 2020,
    rating: 8.9,
    platform: ['PS5'],
    imageUrl: 'https://image.api.playstation.com/vulcan/ap/rnd/202010/0614/YhGGMBRCuoobSMrWMBkfHgch.png',
    coverUrl: 'https://image.api.playstation.com/vulcan/ap/rnd/202010/0614/YhGGMBRCuoobSMrWMBkfHgch.png',
    tags: ['Remake', 'PS Exclusive', 'Classic', 'Difficult'],
    color: '#3b82f6',
  },
  {
    name: 'Elden Ring: Shadow of the Erdtree',
    genre: 'Action RPG DLC',
    developer: 'FromSoftware',
    year: 2024,
    rating: 9.2,
    platform: ['PC', 'PS5', 'PS4', 'Xbox'],
    imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2778580/capsule_616x353.jpg',
    coverUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2778580/library_600x900.jpg',
    tags: ['DLC', 'Expansion', 'Open World'],
    color: '#f59e0b',
  },
  {
    name: 'Armored Core VI: Fires of Rubicon',
    genre: 'Mech Action',
    developer: 'FromSoftware',
    year: 2023,
    rating: 8.7,
    platform: ['PC', 'PS5', 'PS4', 'Xbox'],
    imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888160/capsule_616x353.jpg',
    coverUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1888160/library_600x900.jpg',
    tags: ['Mech', 'Sci-Fi', 'Single-player', 'PvP'],
    color: '#06b6d4',
  },
  {
    name: 'Dark Souls III: The Ringed City',
    genre: 'Action RPG DLC',
    developer: 'FromSoftware',
    year: 2017,
    rating: 9.0,
    platform: ['PC', 'PS4', 'Xbox One'],
    imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/506170/capsule_616x353.jpg',
    coverUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/506170/library_600x900.jpg',
    tags: ['DLC', 'Dark Fantasy', 'Final Chapter'],
    color: '#7c3aed',
  },
  {
    name: 'Dark Souls III: Ashes of Ariandel',
    genre: 'Action RPG DLC',
    developer: 'FromSoftware',
    year: 2016,
    rating: 8.5,
    platform: ['PC', 'PS4', 'Xbox One'],
    imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/463270/capsule_616x353.jpg',
    coverUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/463270/library_600x900.jpg',
    tags: ['DLC', 'Painted World', 'PvP Arena'],
    color: '#9ca3af',
  },
  {
    name: 'Elden Ring Deluxe Edition',
    genre: 'Action RPG Bundle',
    developer: 'FromSoftware',
    year: 2024,
    rating: 9.6,
    platform: ['PC', 'PS5', 'Xbox'],
    imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2921560/capsule_616x353.jpg',
    coverUrl: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2921560/library_600x900.jpg',
    tags: ['Bundle', 'Complete Edition', 'Best Value'],
    color: '#d97706',
  },
];

/**
 * Match a blockchain product name to its static game data.
 * Falls back to null if no match found.
 */
export const getGameData = (productName) => {
  if (!productName) return null;
  const lower = productName.toLowerCase();
  return (
    SOULS_GAMES.find((g) => g.name.toLowerCase() === lower) ||
    SOULS_GAMES.find((g) => lower.includes(g.name.toLowerCase().split(':')[0].trim())) ||
    null
  );
};

/**
 * Get a reliable image URL for a product.
 * Prefers blockchain-stored URL, falls back to static data.
 */
export const getProductImage = (product) => {
  if (product?.imageUrl && product.imageUrl.startsWith('http')) {
    return product.imageUrl;
  }
  const gameData = getGameData(product?.name);
  return gameData?.imageUrl || `https://picsum.photos/seed/${product?.id || 0}/616/353`;
};

export default SOULS_GAMES;
