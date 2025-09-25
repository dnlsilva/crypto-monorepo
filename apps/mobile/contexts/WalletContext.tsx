/**
 * Wallet Context for managing wallet state across the app
 */

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { WalletState, TransactionItem, WalletInfo } from '../types';

interface WalletContextType {
  state: WalletState;
  transactions: TransactionItem[];
  createWallet: () => Promise<WalletInfo>;
  importWallet: (mnemonic: string) => Promise<void>;
  refreshBalance: () => Promise<void>;
  sendTransaction: (recipient: string, amount: string, memo?: string) => Promise<string>;
  signOut: () => void;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

type WalletAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_WALLET'; payload: { address: string; balance: string; nonce: number } }
  | { type: 'SET_BALANCE'; payload: string }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'CLEAR_WALLET' }
  | { type: 'SET_TRANSACTIONS'; payload: TransactionItem[] };

const initialState: WalletState = {
  isInitialized: false,
  address: null,
  balance: '0',
  nonce: 0,
  isLoading: false,
  error: null,
};

function walletReducer(state: WalletState, action: WalletAction): WalletState {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_WALLET':
      return {
        ...state,
        isInitialized: true,
        address: action.payload.address,
        balance: action.payload.balance,
        nonce: action.payload.nonce,
        isLoading: false,
        error: null,
      };
    case 'SET_BALANCE':
      return { ...state, balance: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, isLoading: false };
    case 'CLEAR_WALLET':
      return initialState;
    case 'SET_TRANSACTIONS':
      return { ...state };
    default:
      return state;
  }
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(walletReducer, initialState);
  const [transactions, setTransactions] = React.useState<TransactionItem[]>([]);

  const createWallet = async (): Promise<WalletInfo> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      // TODO: Implement actual wallet creation using @crypto-monorepo/sdk
      // This is a placeholder implementation
      const mockWallet: WalletInfo = {
        mnemonic: 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about',
        address: '0x1234567890123456789012345678901234567890',
        publicKey: '0x123456789abcdef123456789abcdef123456789abcdef123456789abcdef123456789abcdef',
      };

      dispatch({
        type: 'SET_WALLET',
        payload: {
          address: mockWallet.address,
          balance: '1000000000000000000', // 1 ETH in wei
          nonce: 0,
        },
      });

      return mockWallet;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  };

  const importWallet = async (mnemonic: string): Promise<void> => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      // TODO: Implement actual wallet import using @crypto-monorepo/sdk
      // This is a placeholder implementation
      const derivedAddress = '0x9858EfFD232B4033E47d90003D41EC34EcaEda94';

      dispatch({
        type: 'SET_WALLET',
        payload: {
          address: derivedAddress,
          balance: '500000000000000000', // 0.5 ETH in wei
          nonce: 0,
        },
      });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    }
  };

  const refreshBalance = async (): Promise<void> => {
    if (!state.address) return;

    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      // TODO: Implement actual balance query using @crypto-monorepo/sdk
      // This is a placeholder implementation
      const mockBalance = '1500000000000000000'; // 1.5 ETH in wei
      dispatch({ type: 'SET_BALANCE', payload: mockBalance });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to refresh balance' });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const sendTransaction = async (recipient: string, amount: string, memo?: string): Promise<string> => {
    if (!state.address) throw new Error('No wallet initialized');

    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      // TODO: Implement actual transaction sending using @crypto-monorepo/sdk
      // This is a placeholder implementation
      const mockTxHash = '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890';

      // Add transaction to local list
      const newTransaction: TransactionItem = {
        txHash: mockTxHash,
        from: state.address,
        to: recipient,
        amount,
        timestamp: Date.now(),
        status: 'pending',
        memo,
      };

      setTransactions(prev => [newTransaction, ...prev]);

      // Simulate balance update
      const currentBalance = BigInt(state.balance);
      const sendAmount = BigInt(amount);
      const newBalance = (currentBalance - sendAmount).toString();
      dispatch({ type: 'SET_BALANCE', payload: newBalance });

      return mockTxHash;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to send transaction' });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const signOut = () => {
    dispatch({ type: 'CLEAR_WALLET' });
    setTransactions([]);
  };

  const value: WalletContextType = {
    state,
    transactions,
    createWallet,
    importWallet,
    refreshBalance,
    sendTransaction,
    signOut,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
