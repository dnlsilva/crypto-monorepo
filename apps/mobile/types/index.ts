/**
 * Mobile App Type Definitions
 * Based on specifications from the original App.tsx file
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
  status: 'pending' | 'included' | 'failed';
  blockHeight?: number;
  memo?: string;
}

export interface SendFormData {
  recipient: string;
  amount: string;
  memo: string;
}

export interface WalletInfo {
  mnemonic: string;
  address: string;
  publicKey: string;
}

export interface QRPayload {
  type: 'address' | 'payment_request' | 'signed_transaction';
  data: any;
  version: string;
  metadata?: {
    description?: string;
    expiresAt?: number;
  };
}

export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Setup: { mnemonic: string };
  Recovery: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Send: undefined;
  Receive: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  QRScanner: undefined;
  TransactionDetails: { txHash: string };
  Backup: undefined;
};
