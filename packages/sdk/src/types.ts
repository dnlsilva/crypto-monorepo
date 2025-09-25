/**
 * Type definitions for the crypto monorepo SDK
 */

export interface WalletState {
  isInitialized: boolean;
  address: string | null;
  balance: string;
  nonce: number;
  isLoading: boolean;
  error: string | null;
}

export interface TransactionItem {
  txHash: string;
  from: string;
  to: string;
  amount: string;
  timestamp: number;
  status: 'pending' | 'confirmed' | 'failed';
  memo?: string;
}

export interface WalletInfo {
  mnemonic: string;
  address: string;
  publicKey: string;
}

export interface NetworkConfig {
  name: string;
  chainId: number;
  rpcUrl: string;
  explorerUrl?: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
}

export interface SDKConfig {
  defaultNetwork: NetworkConfig;
  supportedNetworks: NetworkConfig[];
}
