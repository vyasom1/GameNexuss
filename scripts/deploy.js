const { ethers } = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log('Deploying contracts with account:', deployer.address);
  console.log('Account balance:', ethers.formatEther(await deployer.provider.getBalance(deployer.address)), 'ETH');

  // Platform fee: 250 basis points = 2.5%
  const platformFee = 250;

  const Shop = await ethers.getContractFactory('Shop');
  const shop = await Shop.deploy(platformFee);
  await shop.waitForDeployment();

  const contractAddress = await shop.getAddress();
  console.log('Shop contract deployed to:', contractAddress);

  // Save contract address to a JSON file for the frontend
  const addressesDir = path.join(__dirname, '..', 'src', 'blockchain');
  if (!fs.existsSync(addressesDir)) {
    fs.mkdirSync(addressesDir, { recursive: true });
  }

  const addresses = { shopAddress: contractAddress };
  fs.writeFileSync(
    path.join(addressesDir, 'contractAddress.json'),
    JSON.stringify(addresses, null, 2)
  );
  console.log('Contract address saved to src/blockchain/contractAddress.json');

  // Seed FromSoftware / Souls series games
  console.log('\nSeeding Souls series products...');
  const products = [
    {
      name: 'Elden Ring',
      description: 'Rise, Tarnished. An open-world action RPG crafted by Hidetaka Miyazaki and George R.R. Martin. Journey through the Lands Between, shattered by the Elden Ring, and become the Elden Lord.',
      price: ethers.parseEther('0.08'),
      stock: 60,
      imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1245620/capsule_616x353.jpg',
      genre: 'Action RPG',
      rating: '9.5',
    },
    {
      name: 'Dark Souls III',
      description: 'The critically acclaimed dark fantasy action RPG returns. Link the Fire or usher in the Age of Dark. Face unforgettable bosses in the most polished entry of the Dark Souls trilogy.',
      price: ethers.parseEther('0.05'),
      stock: 80,
      imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/374320/capsule_616x353.jpg',
      genre: 'Action RPG',
      rating: '9.1',
    },
    {
      name: 'Dark Souls: Remastered',
      description: 'The original dark fantasy legend, fully remastered. Explore the cursed land of Lordran, face legendary bosses, and uncover the deeply woven lore that started the Souls phenomenon.',
      price: ethers.parseEther('0.04'),
      stock: 100,
      imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/570940/capsule_616x353.jpg',
      genre: 'Action RPG',
      rating: '8.8',
    },
    {
      name: 'Dark Souls II: Scholar of the First Sin',
      description: 'Journey to Drangleic, a once-great kingdom now fallen into shadow. Face grueling challenges and unravel the mystery behind the curse that drives men to hollowing.',
      price: ethers.parseEther('0.035'),
      stock: 90,
      imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/335300/capsule_616x353.jpg',
      genre: 'Action RPG',
      rating: '8.2',
    },
    {
      name: 'Sekiro: Shadows Die Twice',
      description: 'Carve your own path in late 1500s Sengoku Japan. As a shinobi, master the art of combat through precision, posture-breaking, and resurrection. Death is not the end.',
      price: ethers.parseEther('0.06'),
      stock: 70,
      imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/814380/capsule_616x353.jpg',
      genre: 'Action Adventure',
      rating: '9.3',
    },
    {
      name: 'Bloodborne',
      description: 'Hunt your nightmares through the cursed city of Yharnam. A gothic action RPG where every insight unravels deeper cosmic horror. Face terrifying beasts and Great Ones in brutal combat.',
      price: ethers.parseEther('0.07'),
      stock: 45,
      imageUrl: 'https://image.api.playstation.com/vulcan/ap/rnd/202010/2618/mADhehFDnSDisFGRF3hbvJDQ.png',
      genre: 'Action RPG',
      rating: '9.4',
    },
    {
      name: 'Demon\'s Souls',
      description: 'The pioneer that started it all. Face the Old One in the kingdom of Boletaria. Choose from multiple starting classes and forge your own legend in this PS5 remake of the 2009 classic.',
      price: ethers.parseEther('0.055'),
      stock: 50,
      imageUrl: 'https://image.api.playstation.com/vulcan/ap/rnd/202010/0614/YhGGMBRCuoobSMrWMBkfHgch.png',
      genre: 'Action RPG',
      rating: '8.9',
    },
    {
      name: 'Elden Ring: Shadow of the Erdtree',
      description: 'The massive expansion to Elden Ring. Venture into the Shadow Realm and uncover the secrets of Miquella. New weapons, new spells, new terrors await in the Land of Shadow.',
      price: ethers.parseEther('0.04'),
      stock: 55,
      imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2778580/capsule_616x353.jpg',
      genre: 'Action RPG DLC',
      rating: '9.2',
    },
    {
      name: 'Armored Core VI: Fires of Rubicon',
      description: 'FromSoftware returns to the mech genre. Pilot a fully customizable Armored Core on the distant planet Rubicon 3. Intense 3D combat across sprawling industrial battlefields.',
      price: ethers.parseEther('0.065'),
      stock: 65,
      imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1888160/capsule_616x353.jpg',
      genre: 'Mech Action',
      rating: '8.7',
    },
    {
      name: 'Dark Souls III: The Ringed City',
      description: 'The final Dark Souls III DLC. Journey to the world\'s end and face the Ringed City, where the world\'s history converges. Encounter the mightiest foes in the entire Souls series.',
      price: ethers.parseEther('0.02'),
      stock: 120,
      imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/506170/capsule_616x353.jpg',
      genre: 'Action RPG DLC',
      rating: '9.0',
    },
    {
      name: 'Dark Souls III: Ashes of Ariandel',
      description: 'Enter the painted world of Ariandel, a frozen realm covered in rot. Uncover the secrets of the Painted World and face the Champion\'s Gravetender in breathtaking snowy landscapes.',
      price: ethers.parseEther('0.015'),
      stock: 130,
      imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/463270/capsule_616x353.jpg',
      genre: 'Action RPG DLC',
      rating: '8.5',
    },
    {
      name: 'Elden Ring Deluxe Edition',
      description: 'The complete Elden Ring experience. Includes the base game and the Shadow of the Erdtree expansion. The definitive Lands Between edition for new and returning Tarnished.',
      price: ethers.parseEther('0.11'),
      stock: 35,
      imageUrl: 'https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/2921560/capsule_616x353.jpg',
      genre: 'Action RPG Bundle',
      rating: '9.6',
    },
  ];

  for (const p of products) {
    const tx = await shop.createProduct(
      p.name,
      `[${p.genre}] ★${p.rating} — ${p.description}`,
      p.price,
      p.stock,
      p.imageUrl
    );
    await tx.wait();
    console.log(`  ✓ Created: ${p.name} (${p.genre})`);
  }

  console.log('\n✅ Deployment complete!');
  console.log('Contract Address:', contractAddress);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
