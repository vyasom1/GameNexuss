import { ethers } from 'ethers';
import ShopABI from './ShopABI.json';
import contractAddress from './contractAddress.json';

const SHOP_ADDRESS = contractAddress.shopAddress;

// ─── Provider / Signer helpers ───────────────────────────────────────────────

export const getProvider = () => {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
  }
  // Ethers v6 BrowserProvider doesn't accept network config in constructor
  return new ethers.BrowserProvider(window.ethereum);
};

export const getSigner = async () => {
  const provider = getProvider();
  return provider.getSigner();
};

export const getContract = async (withSigner = false) => {
  if (withSigner) {
    const signer = await getSigner();
    return new ethers.Contract(SHOP_ADDRESS, ShopABI.abi, signer);
  }
  const provider = getProvider();
  return new ethers.Contract(SHOP_ADDRESS, ShopABI.abi, provider);
};

// ─── Wallet ──────────────────────────────────────────────────────────────────

export const connectWallet = async () => {
  const provider = getProvider();
  await provider.send('eth_requestAccounts', []);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  
  // Add retry logic for balance fetching with RPC error handling
  let balance;
  let retries = 3;
  while (retries > 0) {
    try {
      balance = await provider.getBalance(address);
      break;
    } catch (error) {
      if (error.code === -32002 || error.message.includes('too many errors')) {
        retries--;
        if (retries === 0) throw error;
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
      } else {
        throw error;
      }
    }
  }
  
  return {
    address,
    balance: ethers.formatEther(balance),
  };
};

export const getWalletInfo = async () => {
  const provider = getProvider();
  const accounts = await provider.listAccounts();
  if (accounts.length === 0) return null;
  const address = await accounts[0].getAddress();
  const balance = await provider.getBalance(address);
  return {
    address,
    balance: ethers.formatEther(balance),
  };
};

// ─── Products ─────────────────────────────────────────────────────────────────

export const fetchProducts = async () => {
  try {
    const contract = await getContract();
    const raw = await contract.getProducts();
    console.log('Raw products from blockchain:', raw.length, raw);
    const formatted = raw.map(formatProduct);
    console.log('Formatted products:', formatted.length, formatted);
    return formatted;
  }
};

export const fetchProduct = async (id) => {
  try {
    const contract = await getContract();
    const raw = await contract.getProduct(id);
    return formatProduct(raw);
  } catch (error) {
    console.error('fetchProduct error:', error);
    if (error.code === -32002 || error.message.includes('too many errors')) {
      throw new Error('RPC endpoint is busy. Please refresh the page and try again.');
    }
    if (error.message.includes('BAD_DATA') || error.message.includes('could not decode result data')) {
      throw new Error('Contract synchronization error. Please refresh the page.');
    }
    throw error;
  }
};

export const fetchSellerProducts = async (address) => {
  try {
    const contract = await getContract();
    const raw = await contract.getSellerProducts(address);
    return raw.map(formatProduct);
  } catch (error) {
    console.error('fetchSellerProducts error:', error);
    if (error.code === -32002 || error.message.includes('too many errors')) {
      throw new Error('RPC endpoint is busy. Please refresh the page and try again.');
    }
    if (error.message.includes('BAD_DATA') || error.message.includes('could not decode result data')) {
      throw new Error('Contract synchronization error. Please refresh the page.');
    }
    throw error;
  }
};

export const createProduct = async ({ name, description, price, stock, imageUrl }) => {
  const contract = await getContract(true);
  const priceWei = ethers.parseEther(price.toString());
  
  // Add gas estimation for Hardhat localhost
  let gasEstimate;
  try {
    gasEstimate = await contract.createProduct.estimateGas(name, description, priceWei, stock, imageUrl);
  } catch (err) {
    console.warn('Gas estimation failed, using default:', err);
    gasEstimate = BigInt('300000'); // Default gas limit for Hardhat
  }
  
  const tx = await contract.createProduct(name, description, priceWei, stock, imageUrl, {
    gasLimit: gasEstimate + BigInt('50000') // Add buffer
  });
  return tx; // Return the transaction receipt directly in Ethers v6
};

export const updateProduct = async (id, { name, description, price, stock, imageUrl }) => {
  const contract = await getContract(true);
  const priceWei = ethers.parseEther(price.toString());
  const tx = await contract.updateProduct(id, name, description, priceWei, stock, imageUrl);
  return tx; // Return the transaction receipt directly in Ethers v6
};

export const deleteProduct = async (id) => {
  const contract = await getContract(true);
  const tx = await contract.deleteProduct(id);
  return tx; // Return the transaction receipt directly in Ethers v6
};

// ─── Orders ───────────────────────────────────────────────────────────────────

export const createOrder = async (productId, quantity, pricePerUnit) => {
  const contract = await getContract(true);
  const total = ethers.parseEther((Number(pricePerUnit) * quantity).toString());
  
  // Add gas estimation for Hardhat localhost
  let gasEstimate;
  try {
    gasEstimate = await contract.createOrder.estimateGas(productId, quantity, { value: total });
  } catch (err) {
    console.warn('Gas estimation failed, using default:', err);
    gasEstimate = BigInt('150000'); // Default gas limit for simple transactions
  }
  
  const tx = await contract.createOrder(productId, quantity, { 
    value: total,
    gasLimit: gasEstimate + BigInt('30000') // Add buffer
  });
  return tx; // Return the transaction receipt directly in Ethers v6
};

export const cancelOrder = async (orderId) => {
  const contract = await getContract(true);
  const tx = await contract.cancelOrder(orderId);
  return tx; // Return the transaction receipt directly in Ethers v6
};

export const deliverOrder = async (orderId) => {
  const contract = await getContract(true);
  const tx = await contract.deliverOrder(orderId);
  return tx; // Return the transaction receipt directly in Ethers v6
};

export const fetchOrders = async () => {
  const contract = await getContract();
  const raw = await contract.getOrders();
  return raw.map(formatOrder);
};

export const fetchBuyerOrders = async (address) => {
  const contract = await getContract();
  const raw = await contract.getBuyerOrders(address);
  return raw.map(formatOrder);
};

export const fetchStats = async () => {
  const contract = await getContract();
  const raw = await contract.getStats();
  return {
    totalProducts: Number(raw.totalProducts),
    totalOrders: Number(raw.totalOrders),
    totalSellers: Number(raw.totalSellers),
    totalRevenue: ethers.formatEther(raw.totalRevenue),
  };
};

// ─── Formatters ───────────────────────────────────────────────────────────────

const formatProduct = (p) => ({
  id: Number(p.id),
  name: p.name,
  description: p.description,
  price: ethers.formatEther(p.price),
  priceWei: p.price.toString(),
  stock: Number(p.stock),
  owner: p.owner,
  imageUrl: p.imageUrl,
});

const STATUS_MAP = ['PLACED', 'DELIVERED', 'CANCELLED'];

const formatOrder = (o) => ({
  id: Number(o.id),
  buyer: o.buyer,
  productId: Number(o.productId),
  quantity: Number(o.quantity),
  totalPrice: ethers.formatEther(o.totalPrice),
  status: STATUS_MAP[Number(o.status)],
  timestamp: Number(o.timestamp),
});

// ─── Event Listener ───────────────────────────────────────────────────────────

export const listenToEvents = (callbacks = {}) => {
  const contract = new ethers.Contract(
    SHOP_ADDRESS,
    ShopABI.abi,
    getProvider()
  );

  if (callbacks.onProductCreated) {
    contract.on('ProductCreated', (id, owner, name, price) => {
      callbacks.onProductCreated({ id: Number(id), owner, name, price: ethers.formatEther(price) });
    });
  }

  if (callbacks.onOrderPlaced) {
    contract.on('OrderPlaced', (id, buyer, productId, quantity) => {
      callbacks.onOrderPlaced({ id: Number(id), buyer, productId: Number(productId), quantity: Number(quantity) });
    });
  }

  return () => contract.removeAllListeners();
};

export default {
  connectWallet,
  getWalletInfo,
  fetchProducts,
  fetchProduct,
  fetchSellerProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  createOrder,
  cancelOrder,
  deliverOrder,
  fetchOrders,
  fetchBuyerOrders,
  fetchStats,
  listenToEvents,
};
