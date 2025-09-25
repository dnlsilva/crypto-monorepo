/**
 * Wallet functionality for the crypto monorepo
 */

import { ethers } from 'ethers';
import * as bip39 from 'bip39';

export interface WalletInfo {
  mnemonic: string;
  address: string;
  publicKey: string;
}

export interface TransactionRequest {
  to: string;
  value: string;
  data?: string;
  gasLimit?: string;
  gasPrice?: string;
}

export class CryptoWallet {
  private wallet: ethers.Wallet;
  private provider?: ethers.Provider;

  constructor(privateKey: string, provider?: ethers.Provider) {
    this.wallet = new ethers.Wallet(privateKey, provider);
    this.provider = provider;
  }

  static fromMnemonic(mnemonic: string, provider?: ethers.Provider): CryptoWallet {
    const wallet = ethers.Wallet.fromPhrase(mnemonic, provider);
    return new CryptoWallet(wallet.privateKey, provider);
  }

  static generateMnemonic(): string {
    return bip39.generateMnemonic();
  }

  static validateMnemonic(mnemonic: string): boolean {
    return bip39.validateMnemonic(mnemonic);
  }

  getAddress(): string {
    return this.wallet.address;
  }

  getPublicKey(): string {
    return this.wallet.signingKey.publicKey;
  }

  async getBalance(): Promise<string> {
    if (!this.provider) {
      throw new Error('No provider set');
    }
    const balance = await this.provider.getBalance(this.wallet.address);
    return balance.toString();
  }

  async sendTransaction(tx: TransactionRequest): Promise<string> {
    const transaction = await this.wallet.sendTransaction(tx);
    return transaction.hash;
  }

  signMessage(message: string): string {
    return this.wallet.signMessageSync(message);
  }

  exportWallet(): WalletInfo {
    return {
      mnemonic: '', // Don't expose mnemonic in export
      address: this.wallet.address,
      publicKey: this.wallet.publicKey,
    };
  }
}

export function createWallet(provider?: ethers.Provider): { wallet: CryptoWallet; mnemonic: string } {
  const mnemonic = CryptoWallet.generateMnemonic();
  const wallet = CryptoWallet.fromMnemonic(mnemonic, provider);
  return { wallet, mnemonic };
}

export function importWallet(mnemonic: string, provider?: ethers.Provider): CryptoWallet {
  if (!CryptoWallet.validateMnemonic(mnemonic)) {
    throw new Error('Invalid mnemonic phrase');
  }
  return CryptoWallet.fromMnemonic(mnemonic, provider);
}
