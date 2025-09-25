# @crypto-monorepo/mobile

Unified mobile and web application for the crypto monorepo using React Native, Expo, and react-native-web.

## Overview

This app provides a complete user interface for interacting with the custom blockchain:
- Create and manage wallets with BIP-39 mnemonics
- Send and receive tokens via QR codes or manual entry
- View account balance and transaction history
- Secure on-device transaction signing
- Cross-platform support (iOS, Android, Web)

## User Experience Flows

### 1. Onboarding Flow

**Create New Wallet:**
1. Welcome screen with app introduction
2. Show security warnings about mnemonic storage
3. Generate 12-word BIP-39 mnemonic phrase
4. Display mnemonic with instructions to write it down offline
5. Verify mnemonic by asking user to select words in order
6. Derive address and show to user
7. Store encrypted mnemonic on device
8. Navigate to dashboard

**Import Existing Wallet:**
1. Mnemonic input screen with validation
2. Verify mnemonic format and checksum
3. Derive address and show to user
4. Store encrypted mnemonic on device
5. Navigate to dashboard

**Security Considerations:**
- Clearly explain the importance of offline mnemonic backup
- Warn users never to share their mnemonic
- Provide multiple backup verification steps
- Use secure storage (Keychain/SecureStore on mobile, encrypted IndexedDB on web)

### 2. Dashboard Flow

**Main Dashboard Features:**
1. Account balance display (formatted with proper decimals)
2. Public address display (truncated with copy button)
3. Recent transactions list with status indicators
4. Pull-to-refresh for balance updates
5. Quick action buttons for send/receive
6. Network status indicator

**Data Sources:**
- Query balance and nonce from relayer API
- Fetch transaction history from relayer
- Real-time updates when app is active
- Offline state handling with cached data

### 3. Send Flow (QR Code Generation)

**Send via QR Code:**
1. Enter recipient address (manual or QR scan)
2. Enter amount with balance validation
3. Add optional memo/description
4. Review transaction details
5. Sign transaction locally with private key
6. Generate QR code containing SignedTx
7. Display QR for recipient to scan
8. Option to also submit to relayer directly

**Send via Direct Submission:**
1. Same input steps as QR flow
2. Sign transaction locally
3. Submit SignedTx to relayer API
4. Show transaction confirmation
5. Monitor transaction status

### 4. Receive Flow

**Receive Tokens:**
1. Display current address as QR code
2. Show address text with copy functionality
3. Option to create payment request QR with amount
4. Share address via system share sheet
5. Monitor incoming transactions

**Payment Request QR:**
- Include recipient address, amount, and memo
- Generate QR with payment request format
- Allow sender to scan and pre-fill transaction

### 5. Recovery Flow

**Wallet Recovery:**
1. Import mnemonic phrase input
2. Validate mnemonic format and checksum
3. Derive address and display to user
4. Re-synchronize via relayer (balance, nonce, history)
5. Store encrypted mnemonic securely
6. Navigate to dashboard

**Recovery Validation:**
- Check mnemonic word list validity
- Verify checksum calculation
- Confirm derived address matches expected format

## Technical Implementation

### Required Libraries

**Core Dependencies:**
- `bip39` - Mnemonic generation and validation
- `ethers.js` - Cryptographic operations and key derivation
- `@crypto-monorepo/sdk` - Blockchain interaction SDK
- `@crypto-monorepo/shared` - Shared types and contracts

**Mobile-Specific:**
- `react-native-qrcode-svg` - QR code generation
- `expo-camera` or `vision-camera` - QR code scanning
- `expo-secure-store` - Secure mnemonic storage
- `react-native-biometrics` - Biometric authentication

**Web-Specific:**
- Web Crypto API - Encryption and secure random generation
- IndexedDB - Encrypted local storage
- Canvas/SVG - QR code generation
- getUserMedia - Camera access for QR scanning

### Security Implementation

**Mobile Security (React Native):**
```typescript
// Secure mnemonic storage
import * as SecureStore from 'expo-secure-store';

const storeMnemonic = async (mnemonic: string, password: string) => {
  // Encrypt mnemonic with user password
  const encrypted = await encryptMnemonic(mnemonic, password);
  await SecureStore.setItemAsync('wallet_mnemonic', encrypted);
};

// Biometric authentication
import * as LocalAuthentication from 'expo-local-authentication';

const authenticateWithBiometrics = async () => {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Authenticate to access wallet',
    fallbackLabel: 'Use password',
  });
  return result.success;
};
```

**Web Security (react-native-web):**
```typescript
// Web Crypto API encryption
const encryptMnemonic = async (mnemonic: string, password: string) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(mnemonic);
  const key = await deriveKey(password);
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: crypto.getRandomValues(new Uint8Array(12)) },
    key,
    data
  );
  return encrypted;
};

// IndexedDB storage
const storeEncryptedMnemonic = async (encryptedData: ArrayBuffer) => {
  const db = await openDB('wallet', 1);
  await db.put('credentials', encryptedData, 'mnemonic');
};
```

### Component Architecture

**Main Components:**
```typescript
// App.tsx - Main app with navigation
export default function App() {
  return (
    <WalletProvider>
      <ThemeProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </ThemeProvider>
    </WalletProvider>
  );
}

// Navigation structure
const RootNavigator = () => {
  const { isAuthenticated } = useWallet();
  return isAuthenticated ? <MainNavigator /> : <AuthNavigator />;
};

// Main tab navigation
const MainNavigator = () => (
  <Tab.Navigator>
    <Tab.Screen name="Dashboard" component={DashboardScreen} />
    <Tab.Screen name="Send" component={SendScreen} />
    <Tab.Screen name="Receive" component={ReceiveScreen} />
    <Tab.Screen name="Settings" component={SettingsScreen} />
  </Tab.Navigator>
);
```

**State Management:**
```typescript
// Wallet context
interface WalletContextType {
  // Wallet state
  isInitialized: boolean;
  address: string | null;
  balance: string;
  nonce: number;
  
  // Actions
  createWallet: (password: string) => Promise<string>; // Returns mnemonic
  importWallet: (mnemonic: string, password: string) => Promise<void>;
  signTransaction: (payload: PayloadTransfer) => Promise<SignedTx>;
  refreshBalance: () => Promise<void>;
  
  // Transaction state
  transactions: TransactionItem[];
  isLoading: boolean;
  error: string | null;
}
```

### QR Code Implementation

**QR Generation:**
```typescript
import QRCode from 'react-native-qrcode-svg';

const TransactionQR = ({ signedTx }: { signedTx: SignedTx }) => {
  const qrPayload: QRPayload = {
    signedTx,
    version: '1.0',
    metadata: {
      description: 'Payment transaction',
      expiresAt: Date.now() + 300000 // 5 minutes
    }
  };
  
  const qrString = encodeQRPayload(qrPayload);
  
  return (
    <QRCode
      value={qrString}
      size={200}
      backgroundColor="white"
      color="black"
    />
  );
};
```

**QR Scanning:**
```typescript
import { BarCodeScanner } from 'expo-barcode-scanner';

const QRScannerScreen = () => {
  const handleBarCodeScanned = ({ data }: { data: string }) => {
    try {
      const qrPayload = parseQRPayload(data);
      // Handle scanned transaction
      navigateToTransactionReview(qrPayload.signedTx);
    } catch (error) {
      showError('Invalid QR code format');
    }
  };

  return (
    <BarCodeScanner
      onBarCodeScanned={handleBarCodeScanned}
      style={StyleSheet.absoluteFillObject}
    />
  );
};
```

### Platform-Specific Features

**Mobile-Only Features:**
- Camera access for QR scanning
- Biometric authentication (Touch ID, Face ID, fingerprint)
- Push notifications for transaction updates
- App backgrounding protection (hide sensitive data)
- Native share sheet integration

**Web-Only Features:**
- Keyboard shortcuts for common actions
- File download for mnemonic backup
- Browser notifications
- Clipboard API for address copying
- Responsive design for desktop screens

**Cross-Platform Features:**
- Transaction signing and verification
- Balance and transaction queries
- QR code generation
- Secure storage (platform-appropriate)
- Network error handling

### Error Handling

**Network Errors:**
```typescript
const handleNetworkError = (error: Error) => {
  if (error.message.includes('Network')) {
    showError('Network connection failed. Please check your internet.');
  } else if (error.message.includes('timeout')) {
    showError('Request timed out. Please try again.');
  } else {
    showError('An unexpected error occurred.');
  }
};
```

**Validation Errors:**
```typescript
const validateSendForm = (form: SendFormData): string | null => {
  if (!isValidAddress(form.recipient)) {
    return 'Invalid recipient address';
  }
  if (BigInt(form.amount) <= 0) {
    return 'Amount must be greater than zero';
  }
  if (BigInt(form.amount) > BigInt(balance)) {
    return 'Insufficient balance';
  }
  return null;
};
```

## Development Setup

### Prerequisites
- Node.js 18+
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio/Emulator (for Android development)

### Installation
```bash
cd apps/mobile
pnpm install
```

### Development Commands
```bash
# Start development server
pnpm start

# Run on iOS simulator
pnpm ios

# Run on Android emulator
pnpm android

# Run on web
pnpm web

# Build for production
pnpm build
```

### Testing

**Unit Tests:**
```bash
pnpm test
```

**E2E Tests:**
```bash
# TODO: Implement E2E tests with Detox or similar
pnpm test:e2e
```

**Manual Testing Checklist:**
- [ ] Wallet creation and backup
- [ ] Mnemonic import and recovery
- [ ] Balance display and refresh
- [ ] Send transaction via QR
- [ ] Send transaction via direct submission
- [ ] Receive address QR generation
- [ ] QR code scanning
- [ ] Transaction history display
- [ ] Biometric authentication (mobile)
- [ ] App backgrounding security (mobile)
- [ ] Web browser compatibility
- [ ] Responsive design (web)

## Security Considerations

### Threat Model
- **Malicious apps**: Secure storage prevents other apps from accessing mnemonics
- **Device compromise**: Biometric/password protection adds additional security layer
- **Network attacks**: All sensitive operations happen locally, only signed transactions sent over network
- **Phishing**: Clear UI indicators for transaction details and recipient addresses

### Security Best Practices
1. **Never log sensitive data** (mnemonics, private keys)
2. **Validate all inputs** before processing
3. **Use secure random number generation** for wallet creation
4. **Implement proper error handling** without exposing sensitive information
5. **Regular security audits** of cryptographic operations
6. **Keep dependencies updated** for security patches

### Compliance Considerations
- Implement proper data handling for privacy regulations
- Provide clear terms of service and privacy policy
- Include security disclosures and responsible disclosure policy
- Consider regulatory requirements for financial applications

## Deployment

### Mobile App Stores
```bash
# Build for iOS App Store
expo build:ios --type archive

# Build for Google Play Store  
expo build:android --type app-bundle
```

### Web Deployment
```bash
# Build for web hosting
expo build:web

# Deploy to hosting service (Netlify, Vercel, etc.)
```

### Configuration
- Configure app icons and splash screens
- Set up deep linking for transaction URLs
- Configure push notification services
- Set up crash reporting and analytics (privacy-compliant)
