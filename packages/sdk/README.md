# @crypto-monorepo/sdk

JavaScript/TypeScript SDK for interacting with the crypto monorepo blockchain and relayer.

## Overview

This SDK provides a high-level interface for:
- Creating and managing wallets
- Signing transactions
- Interacting with the relayer API
- Verifying signatures and transactions
- Generating and parsing QR codes

## API Surface Specification

### Wallet Management

#### `createWallet(): Promise<WalletInfo>`

Creates a new wallet with a BIP-39 mnemonic phrase.

**Returns:**
```typescript
interface WalletInfo {
  mnemonic: string;      // 12-word BIP-39 mnemonic
  address: string;       // Derived public address
  publicKey: string;     // Public key in hex format
}
```

**Example:**
```typescript
const wallet = await createWallet();
console.log('Mnemonic:', wallet.mnemonic);
console.log('Address:', wallet.address);
```

#### `importWallet(mnemonic: string, password?: string): Promise<WalletInfo>`

Imports a wallet from a BIP-39 mnemonic phrase.

**Parameters:**
- `mnemonic`: 12-word BIP-39 mnemonic phrase
- `password`: Optional password for additional security

**Returns:** `WalletInfo` object

**Example:**
```typescript
const wallet = await importWallet('abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about');
```

#### `deriveAddress(mnemonic: string, derivationPath?: string): string`

Derives an address from a mnemonic without exposing the private key.

**Parameters:**
- `mnemonic`: BIP-39 mnemonic phrase
- `derivationPath`: Optional derivation path (default: "m/44'/60'/0'/0/0")

**Returns:** Address string

### Transaction Signing

#### `signPayload(payload: PayloadTransfer, mnemonic: string): Promise<SignedTx>`

Signs a transaction payload with the private key derived from the mnemonic.

**Parameters:**
- `payload`: PayloadTransfer object
- `mnemonic`: BIP-39 mnemonic phrase

**Returns:** `SignedTx` object with signature

**Example:**
```typescript
const payload: PayloadTransfer = {
  from: '0x1234...',
  to: '0x5678...',
  amount: '1000000000000000000',
  nonce: 1,
  timestamp: Date.now(),
  memo: 'Test transfer'
};

const signedTx = await signPayload(payload, mnemonic);
```

#### `signPayloadWithKey(payload: PayloadTransfer, privateKey: string): Promise<SignedTx>`

Signs a transaction payload with a raw private key.

**Parameters:**
- `payload`: PayloadTransfer object
- `privateKey`: Private key in hex format

**Returns:** `SignedTx` object

### Transaction Verification

#### `verifySignedTx(signedTx: SignedTx): Promise<VerificationResult>`

Verifies the signature of a signed transaction.

**Returns:**
```typescript
interface VerificationResult {
  isValid: boolean;
  signerAddress?: string;
  error?: string;
}
```

**Example:**
```typescript
const result = await verifySignedTx(signedTx);
if (result.isValid) {
  console.log('Signed by:', result.signerAddress);
} else {
  console.error('Invalid signature:', result.error);
}
```

#### `computeTxHash(signedTx: SignedTx): string`

Computes the transaction hash for a signed transaction.

**Parameters:**
- `signedTx`: SignedTx object

**Returns:** Transaction hash as hex string

### Relayer API Integration

#### `sendSignedTx(signedTx: SignedTx, relayerUrl?: string): Promise<SendTxResponse>`

Submits a signed transaction to the relayer.

**Parameters:**
- `signedTx`: SignedTx object
- `relayerUrl`: Optional relayer URL (default: from config)

**Returns:** `SendTxResponse` object

**Example:**
```typescript
const response = await sendSignedTx(signedTx);
if (response.status === 'accepted') {
  console.log('Transaction hash:', response.txHash);
} else {
  console.error('Transaction rejected:', response.error);
}
```

#### `getBalance(address: string, relayerUrl?: string): Promise<BalanceResponse>`

Queries the balance for an address.

**Example:**
```typescript
const balance = await getBalance('0x1234...');
console.log('Balance:', balance.balance);
console.log('Nonce:', balance.nonce);
```

#### `getTxStatus(txHash: string, relayerUrl?: string): Promise<TxStatusResponse>`

Gets the status of a transaction by hash.

**Example:**
```typescript
const status = await getTxStatus('0xabcd...');
console.log('Status:', status.status);
if (status.blockHeight) {
  console.log('Block height:', status.blockHeight);
}
```

### QR Code Utilities

#### `generateQRPayload(signedTx: SignedTx, metadata?: QRMetadata): string`

Generates a QR code payload string from a signed transaction.

**Parameters:**
- `signedTx`: SignedTx object
- `metadata`: Optional metadata for the QR code

**Returns:** Base64-encoded QR payload string

**Example:**
```typescript
const qrString = generateQRPayload(signedTx, {
  description: 'Payment for coffee',
  expiresAt: Date.now() + 300000 // 5 minutes
});
```

#### `parseQRPayload(qrString: string): Promise<QRPayload>`

Parses a QR code payload string back into a QRPayload object.

**Parameters:**
- `qrString`: Base64-encoded QR payload string

**Returns:** `QRPayload` object

**Example:**
```typescript
const qrPayload = await parseQRPayload(qrString);
const signedTx = qrPayload.signedTx;
```

### Utility Functions

#### `validateAddress(address: string): boolean`

Validates if an address string is properly formatted.

#### `formatAmount(amount: string, decimals?: number): string`

Formats an amount string for display purposes.

#### `parseAmount(amount: string, decimals?: number): string`

Parses a human-readable amount into the smallest unit.

## Configuration

The SDK can be configured with default values:

```typescript
import { configure } from '@crypto-monorepo/sdk';

configure({
  relayerUrl: 'http://localhost:3001',
  derivationPath: "m/44'/60'/0'/0/0",
  networkId: 'local-dev'
});
```

## Error Handling

All SDK functions that can fail will throw typed errors:

```typescript
import { SDKError, ErrorCode } from '@crypto-monorepo/sdk';

try {
  const wallet = await importWallet('invalid mnemonic');
} catch (error) {
  if (error instanceof SDKError) {
    switch (error.code) {
      case ErrorCode.INVALID_MNEMONIC:
        console.error('Invalid mnemonic phrase');
        break;
      case ErrorCode.NETWORK_ERROR:
        console.error('Network connection failed');
        break;
      default:
        console.error('Unknown error:', error.message);
    }
  }
}
```

## Example JSON Requests/Responses

### Send Transaction Request
```json
POST /api/v1/tx/send
{
  "payload": {
    "from": "0x1234567890123456789012345678901234567890",
    "to": "0x0987654321098765432109876543210987654321",
    "amount": "1000000000000000000",
    "nonce": 1,
    "timestamp": 1634567890123,
    "memo": "Payment for services"
  },
  "signature": "0xabcdef...",
  "publicKey": "0x123456..."
}
```

### Send Transaction Response
```json
{
  "status": "accepted",
  "txHash": "0xfedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210"
}
```

### Balance Query Response
```json
{
  "address": "0x1234567890123456789012345678901234567890",
  "balance": "5000000000000000000",
  "nonce": 2
}
```

### Transaction Status Response
```json
{
  "txHash": "0xfedcba9876543210fedcba9876543210fedcba9876543210fedcba9876543210",
  "status": "included",
  "blockHeight": 12345,
  "rawTx": {
    "payload": {
      "from": "0x1234567890123456789012345678901234567890",
      "to": "0x0987654321098765432109876543210987654321",
      "amount": "1000000000000000000",
      "nonce": 1,
      "timestamp": 1634567890123
    },
    "signature": "0xabcdef..."
  }
}
```

## Security Considerations

- **Never upload mnemonics**: The SDK signs transactions locally and never sends private keys or mnemonics to the relayer
- **Secure storage**: Use appropriate secure storage mechanisms for mnemonics (encrypted storage on mobile, Web Crypto API on web)
- **Nonce management**: Always query the current nonce before creating transactions to prevent replay attacks
- **Amount validation**: Validate amounts on the client side before signing
- **Timestamp validation**: Use recent timestamps and validate on the server side

## Implementation Notes

This README describes the intended API surface. The actual implementation should:

1. Use `ethers.js` for cryptographic operations and key derivation
2. Use `bip39` for mnemonic generation and validation
3. Implement proper error handling with typed errors
4. Include comprehensive unit tests for all functions
5. Support both Node.js and browser environments
6. Use secure random number generation for wallet creation
7. Implement proper serialization for transaction signing
8. Include rate limiting and retry logic for API calls

## Testing

The SDK should include tests for:
- Wallet creation and import
- Transaction signing and verification
- API integration with mock relayer
- QR code generation and parsing
- Error handling scenarios
- Cross-platform compatibility (Node.js + browsers)
