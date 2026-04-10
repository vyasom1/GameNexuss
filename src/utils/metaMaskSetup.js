/**
 * MetaMask Network Setup Guide
 * Helps users manually configure localhost network in MetaMask
 */

export const LOCALHOST_NETWORK_CONFIG = {
  chainId: '0x7a69', // 31337 in hex
  chainName: 'Hardhat Localhost',
  rpcUrls: ['http://127.0.0.1:8545'],
  nativeCurrency: {
    name: 'ETH',
    symbol: 'ETH',
    decimals: 18,
  },
  blockExplorerUrls: null,
};

export const getManualSetupInstructions = () => {
  return {
    title: 'Manual MetaMask Setup Instructions',
    steps: [
      '1. Open MetaMask extension',
      '2. Click on the network dropdown (top left)',
      '3. Click "Add network" or "Custom RPC"',
      '4. Enter the following details:',
      {
        'Network Name': 'Hardhat Localhost',
        'New RPC URL': 'http://127.0.0.1:8545',
        'Chain ID': '31337',
        'Currency Symbol': 'ETH',
      },
      '5. Click "Save"',
      '6. Select the "Hardhat Localhost" network from the dropdown',
      '7. Refresh the game store page and try purchasing again'
    ]
  };
};

export const checkMetaMaskInstallation = () => {
  if (typeof window.ethereum === 'undefined') {
    return {
      installed: false,
      message: 'MetaMask is not installed. Please install MetaMask browser extension.',
      installUrl: 'https://metamask.io/download/'
    };
  }
  return {
    installed: true,
    message: 'MetaMask is installed and ready.'
  };
};
