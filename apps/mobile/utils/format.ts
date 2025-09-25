/**
 * Utility functions for formatting data
 */

/**
 * Format wei amount to ETH with proper decimals
 */
export function formatBalance(weiAmount: string, decimals: number = 4): string {
  try {
    const wei = BigInt(weiAmount);
    const eth = Number(wei) / Math.pow(10, 18);
    return eth.toFixed(decimals);
  } catch {
    return '0.0000';
  }
}

/**
 * Parse ETH amount to wei
 */
export function parseAmount(ethAmount: string): string {
  try {
    const eth = parseFloat(ethAmount);
    const wei = BigInt(Math.floor(eth * Math.pow(10, 18)));
    return wei.toString();
  } catch {
    return '0';
  }
}

/**
 * Truncate address for display
 */
export function truncateAddress(address: string, start: number = 6, end: number = 4): string {
  if (!address || address.length < start + end) return address;
  return `${address.slice(0, start)}...${address.slice(-end)}`;
}

/**
 * Format timestamp to readable date
 */
export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Validate Ethereum address format
 */
export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

/**
 * Validate amount format and value
 */
export function isValidAmount(amount: string, maxBalance?: string): { isValid: boolean; error?: string } {
  const num = parseFloat(amount);
  
  if (isNaN(num) || num <= 0) {
    return { isValid: false, error: 'Please enter a valid amount' };
  }

  if (maxBalance) {
    const maxEth = parseFloat(formatBalance(maxBalance));
    if (num > maxEth) {
      return { isValid: false, error: 'Insufficient balance' };
    }
  }

  return { isValid: true };
}
