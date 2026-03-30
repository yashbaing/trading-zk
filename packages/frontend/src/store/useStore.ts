import { create } from 'zustand';
import { ethers } from 'ethers';

interface AppState {
  // Web3
  provider: ethers.Provider | null;
  signer: ethers.Signer | null;
  account: string | null;
  connected: boolean;

  // User data
  walletBalance: string;
  portfolio: Record<string, string>;
  userOrders: any[];

  // FHE
  fhePublicKey: string | null;

  // Actions
  initializeWeb3: () => Promise<void>;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  generateFHEKeys: () => Promise<void>;
  updateBalance: (balance: string) => void;
  addToPortfolio: (asset: string, amount: string) => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  provider: null,
  signer: null,
  account: null,
  connected: false,
  walletBalance: '0',
  portfolio: {},
  userOrders: [],
  fhePublicKey: null,

  // Web3 initialization
  initializeWeb3: async () => {
    try {
      if (typeof window !== 'undefined' && (window as any).ethereum) {
        const provider = new ethers.BrowserProvider((window as any).ethereum);
        set({ provider });
      }
    } catch (error) {
      console.error('Failed to initialize Web3:', error);
    }
  },

  // Connect wallet
  connectWallet: async () => {
    try {
      const { provider } = get();
      if (!provider) throw new Error('Provider not initialized');

      const signer = await provider.getSigner();
      const account = await signer.getAddress();

      const balance = await provider.getBalance(account);
      const formattedBalance = ethers.formatEther(balance);

      set({
        signer,
        account,
        connected: true,
        walletBalance: formattedBalance,
      });

      // Generate FHE keys
      await get().generateFHEKeys();
    } catch (error) {
      console.error('Failed to connect wallet:', error);
      throw error;
    }
  },

  // Disconnect wallet
  disconnectWallet: () => {
    set({
      signer: null,
      account: null,
      connected: false,
      walletBalance: '0',
      fhePublicKey: null,
    });
  },

  // Generate FHE keys (client-side)
  generateFHEKeys: async () => {
    try {
      // In production, use Zama's FHE key generation
      // This is a placeholder
      const publicKey = ethers.id('fhe-public-key-' + Date.now());
      set({ fhePublicKey: publicKey });
    } catch (error) {
      console.error('Failed to generate FHE keys:', error);
    }
  },

  // Update balance
  updateBalance: (balance: string) => {
    set({ walletBalance: balance });
  },

  // Add to portfolio
  addToPortfolio: (asset: string, amount: string) => {
    set((state) => ({
      portfolio: {
        ...state.portfolio,
        [asset]: amount,
      },
    }));
  },
}));
