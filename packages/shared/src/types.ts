/**
 * Shared TypeScript types and contracts for the crypto monorepo
 * 
 * This file contains all the core data structures used across the system:
 * - Transaction payloads and signed transactions
 * - QR code payload formats
 * - API request/response types
 * - Blockchain state types
 * 
 * IMPORTANT: These are placeholder type definitions with detailed specifications.
 * Implement the actual serialization/deserialization logic when building the system.
 */

/**
 * PayloadTransfer - Core transaction payload structure
 * 
 * Represents a transfer of tokens from one address to another.
 * This payload will be signed to create a complete transaction.
 */
export interface PayloadTransfer {
  /** Sender address in hex format (e.g., "0x1234...") */
  from: string;
  
  /** Recipient address in hex format (e.g., "0x5678...") */
  to: string;
  
  /** Amount to transfer in smallest token unit as string to avoid precision issues */
  amount: string;
  
  /** Account sequence number for replay protection */
  nonce: number;
  
  /** Timestamp in milliseconds since epoch when transaction was created */
  timestamp: number;
  
  /** Optional memo/note for the transaction */
  memo?: string;
}

/**
 * SignedTx - Complete signed transaction structure
 * 
 * Contains the payload and cryptographic proof that the sender authorized it.
 * This is what gets submitted to the relayer and eventually to the blockchain.
 */
export interface SignedTx {
  /** The transaction payload containing transfer details */
  payload: PayloadTransfer;
  
  /** Cryptographic signature of the serialized payload */
  signature: string;
  
  /** Optional public key for signature verification (if not derivable from signature) */
  publicKey?: string;
}

/**
 * QRPayload - Structure for QR code encoding
 * 
 * QR codes will encode a JSON object containing a signed transaction and metadata.
 * Recommended encoding: base64(JSON.stringify(QRPayload)) to reduce QR size.
 * 
 * Maximum payload considerations:
 * - QR codes have size limits (typically 2953 bytes for binary mode)
 * - Consider splitting large payloads across multiple QR codes if needed
 * - Include sequence numbers for multi-part QR codes
 */
export interface QRPayload {
  /** The complete signed transaction */
  signedTx: SignedTx;
  
  /** Version for QR payload format (for future compatibility) */
  version: string;
  
  /** Optional metadata for display purposes */
  metadata?: {
    /** Human-readable description */
    description?: string;
    /** Expiry timestamp for the QR code */
    expiresAt?: number;
  };
  
  /** For multi-part QR codes */
  multipart?: {
    /** Current part number (1-based) */
    current: number;
    /** Total number of parts */
    total: number;
    /** Unique ID to group parts together */
    id: string;
  };
}

/**
 * Account state structure
 */
export interface AccountState {
  /** Account address */
  address: string;
  
  /** Current balance in smallest token unit */
  balance: string;
  
  /** Current nonce/sequence number */
  nonce: number;
  
  /** Last updated block height */
  lastUpdated?: number;
}

/**
 * Transaction status enumeration
 */
export enum TxStatus {
  PENDING = "pending",
  INCLUDED = "included", 
  FAILED = "failed"
}

/**
 * Transaction record structure
 */
export interface TxRecord {
  /** Transaction hash */
  txHash: string;
  
  /** Current status */
  status: TxStatus;
  
  /** Block height where tx was included (if applicable) */
  blockHeight?: number;
  
  /** The original signed transaction */
  rawTx?: SignedTx;
  
  /** Error message if failed */
  error?: string;
  
  /** Timestamp when tx was first seen */
  timestamp: number;
}

/**
 * API Response types for relayer endpoints
 */

export interface SendTxResponse {
  /** Status of the transaction submission */
  status: "accepted" | "rejected";
  
  /** Transaction hash if accepted */
  txHash?: string;
  
  /** Error message if rejected */
  error?: string;
}

export interface BalanceResponse {
  /** Account address */
  address: string;
  
  /** Current balance in smallest token unit */
  balance: string;
  
  /** Current nonce */
  nonce: number;
}

export interface TxStatusResponse {
  /** Transaction hash */
  txHash: string;
  
  /** Current status */
  status: TxStatus;
  
  /** Block height if included */
  blockHeight?: number;
  
  /** Original transaction data */
  rawTx?: SignedTx;
  
  /** Error message if failed */
  error?: string;
}

/**
 * Top-up request structure (for admin/integration endpoints)
 * 
 * Used by payment providers to credit user accounts after off-chain payments.
 * Requires authentication and audit logging.
 */
export interface TopUpRequest {
  /** Address to credit */
  address: string;
  
  /** Amount to credit in smallest token unit */
  amount: string;
  
  /** Payment provider reference ID */
  paymentRef: string;
  
  /** Timestamp of the off-chain payment */
  paymentTimestamp: number;
  
  /** Payment provider identifier */
  provider: string;
  
  /** Additional metadata for audit trail */
  metadata?: Record<string, any>;
}

export interface TopUpResponse {
  /** Status of the top-up */
  status: "success" | "failed";
  
  /** Internal transaction ID */
  transactionId?: string;
  
  /** Error message if failed */
  error?: string;
}

/**
 * Blockchain event types
 */
export interface TransferEvent {
  /** Event type */
  type: "transfer";
  
  /** Sender address */
  from: string;
  
  /** Recipient address */
  to: string;
  
  /** Amount transferred */
  amount: string;
  
  /** Transaction hash */
  txHash: string;
  
  /** Block height */
  blockHeight: number;
}

/**
 * ABCI application state interface
 */
export interface AppState {
  /** Current block height */
  height: number;
  
  /** Application hash */
  appHash: string;
  
  /** Total supply */
  totalSupply: string;
  
  /** Account states mapped by address */
  accounts: Record<string, AccountState>;
}

/**
 * Serialization utilities (to be implemented)
 * 
 * TODO: Implement these functions when building the actual system:
 * - serializePayload(payload: PayloadTransfer): Uint8Array
 * - deserializePayload(data: Uint8Array): PayloadTransfer
 * - encodeQRPayload(qrPayload: QRPayload): string
 * - decodeQRPayload(encoded: string): QRPayload
 * - validateSignedTx(signedTx: SignedTx): boolean
 * - computeTxHash(signedTx: SignedTx): string
 */

/**
 * Constants and configuration
 */
export const CONFIG = {
  /** Maximum transaction memo length */
  MAX_MEMO_LENGTH: 256,
  
  /** Maximum amount per transaction (as string) */
  MAX_TRANSFER_AMOUNT: "1000000000000000000", // 1e18
  
  /** Transaction timeout in milliseconds */
  TX_TIMEOUT_MS: 300000, // 5 minutes
  
  /** QR code version */
  QR_VERSION: "1.0",
  
  /** Supported signature algorithms */
  SUPPORTED_SIG_ALGORITHMS: ["secp256k1"] as const,
} as const;

export type SupportedSigAlgorithm = typeof CONFIG.SUPPORTED_SIG_ALGORITHMS[number];
