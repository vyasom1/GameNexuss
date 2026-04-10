import { ethers } from 'ethers';
import { toast } from 'react-toastify';
import * as shopService from './shopService';

// Contract address for receiving payments
const SHOP_CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3';

/**
 * Check if MetaMask is installed and connected
 */
export const checkWalletConnection = async () => {
  if (!window.ethereum) {
    toast.error('MetaMask is not installed. Please install MetaMask to continue.');
    throw new Error('MetaMask not installed');
  }
  
  try {
    const accounts = await window.ethereum.request({ method: 'eth_accounts' });
    if (accounts.length === 0) {
      toast.error('Please connect your wallet to continue.');
      throw new Error('Wallet not connected');
    }
    return accounts[0];
  } catch (error) {
    console.error('Wallet connection check failed:', error);
    throw error;
  }
};

/**
 * Request account access from MetaMask
 */
export const requestAccountAccess = async () => {
  try {
    const accounts = await window.ethereum.request({ 
      method: 'eth_requestAccounts' 
    });
    return accounts[0];
  } catch (error) {
    console.error('Account access request failed:', error);
    toast.error('Failed to connect wallet. Please try again.');
    throw error;
  }
};

/**
 * Convert ETH price string to wei
 */
export const ethToWei = (ethAmount) => {
  return ethers.parseEther(ethAmount.toString());
};

/**
 * Create and execute a Web3 transaction for purchasing a game
 */
export const purchaseGame = async (game, userAddress) => {
  try {
    // Check wallet connection
    const connectedAddress = await checkWalletConnection();
    
    // Get the current network and switch if needed
    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
    if (chainId !== '0x7a69') { // 31337 in hex
      console.log('Current chain ID:', chainId, 'Expected: 0x7a69');
      toast.info('Switching to localhost network...');
      await switchToLocalhost();
      
      // Verify the switch worked
      const newChainId = await window.ethereum.request({ method: 'eth_chainId' });
      if (newChainId !== '0x7a69') {
        toast.error('Failed to switch to localhost network. Please switch manually in MetaMask.');
        throw new Error('Wrong network');
      }
    }

    console.log('Executing purchase:', {
      game: game.name,
      price: game.price,
      productId: game.id,
      from: connectedAddress
    });

    // Use the shopService to create an order (this calls the smart contract)
    // Pass price in ETH format, shopService will convert to wei internally
    const receipt = await shopService.createOrder(game.id, 1, game.price);
    
    console.log('Transaction sent:', receipt.hash);
    toast.info('Transaction sent! Waiting for confirmation...');
    
    console.log('Transaction confirmed:', receipt);
    console.log('Receipt structure:', {
      hash: receipt.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed,
      gasUsedType: typeof receipt.gasUsed
    });
    
    return {
      success: true,
      transactionHash: receipt.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed ? receipt.gasUsed.toString() : '0',
      game: game,
      buyer: connectedAddress
    };
    
  } catch (error) {
    console.error('Transaction failed:', error);
    
    // Handle specific error cases
    if (error.code === 4001) {
      toast.error('Transaction rejected by user.');
    } else if (error.code === -32603 || error.message.includes('insufficient funds')) {
      toast.error('Insufficient funds for this purchase. Please get test ETH from the Hardhat faucet.');
    } else if (error.message.includes('wrong network') || error.message.includes('Wrong network')) {
      toast.error('Wrong network. Please switch to localhost network (Chain ID: 31337).');
    } else if (error.message.includes('INVALID_ARGUMENT')) {
      toast.error('Invalid game ID. Please try again or refresh the page.');
    } else {
      toast.error('Transaction failed: ' + error.message);
    }
    
    throw error;
  }
};

/**
 * Get user's ETH balance
 */
export const getBalance = async (address) => {
  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const balance = await provider.getBalance(address);
    return ethers.formatEther(balance);
  } catch (error) {
    console.error('Failed to get balance:', error);
    return '0';
  }
};

/**
 * Switch to localhost network if not already connected
 */
export const switchToLocalhost = async () => {
  try {
    // First try to switch to the existing network
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: '0x7a69' }], // 31337 in hex
    });
  } catch (switchError) {
    // This error code indicates that the chain has not been added to MetaMask
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [
            {
              chainId: '0x7a69',
              chainName: 'Hardhat Localhost',
              rpcUrls: ['http://127.0.0.1:8545'],
              nativeCurrency: {
                name: 'ETH',
                symbol: 'ETH',
                decimals: 18,
              },
              blockExplorerUrls: null, // No block explorer for localhost
            },
          ],
        });
        console.log('Successfully added localhost network to MetaMask');
        toast.success('Localhost network added to MetaMask!');
      } catch (addError) {
        console.error('Failed to add localhost network:', addError);
        toast.error('Failed to add localhost network to MetaMask. Please add it manually.');
        // Provide manual instructions
        toast.info('Manual setup: Network Name: Hardhat Localhost, RPC URL: http://127.0.0.1:8545, Chain ID: 31337, Currency: ETH');
      }
    } else {
      console.error('Failed to switch to localhost network:', switchError);
      toast.error('Failed to switch to localhost network. Please check your MetaMask settings.');
    }
  }
};
