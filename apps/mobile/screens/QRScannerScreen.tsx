/**
 * QRScannerScreen Component
 * 
 * Purpose: Scan QR codes for transactions and addresses
 * Features: Camera scanning, QR validation, manual input fallback
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { isValidAddress } from '../utils/format';
import { QRPayload } from '../types';

export default function QRScannerScreen() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [scanHistory, setScanHistory] = useState<string[]>([]);

  useEffect(() => {
    // TODO: Request camera permissions
    // This is a placeholder - implement actual camera permission request
    requestCameraPermission();
  }, []);

  const requestCameraPermission = async () => {
    // TODO: Implement actual camera permission request using Expo Camera
    // For now, we'll simulate permission granted
    setHasPermission(true);
  };

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;

    setScanned(true);
    processScannedData(data);
  };

  const processScannedData = (data: string) => {
    try {
      // Add to scan history
      setScanHistory(prev => [data, ...prev.slice(0, 9)]); // Keep last 10 scans

      // Try to parse as JSON (QR payload)
      try {
        const qrPayload: QRPayload = JSON.parse(data);
        handleQRPayload(qrPayload);
        return;
      } catch {
        // Not JSON, try other formats
      }

      // Check if it's a simple Ethereum address
      if (isValidAddress(data)) {
        handleAddressScanned(data);
        return;
      }

      // Check if it's an Ethereum URI (ethereum:address?value=amount)
      if (data.startsWith('ethereum:')) {
        handleEthereumURI(data);
        return;
      }

      // Unknown format
      Alert.alert(
        'Unknown QR Format',
        'The scanned QR code format is not recognized.',
        [
          { text: 'Try Again', onPress: () => setScanned(false) },
          { text: 'Cancel', onPress: () => router.back() },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Scan Error',
        'Failed to process the scanned QR code.',
        [
          { text: 'Try Again', onPress: () => setScanned(false) },
          { text: 'Cancel', onPress: () => router.back() },
        ]
      );
    }
  };

  const handleQRPayload = (payload: QRPayload) => {
    switch (payload.type) {
      case 'address':
        handleAddressScanned(payload.data);
        break;
      
      case 'payment_request':
        handlePaymentRequest(payload.data);
        break;
      
      case 'signed_transaction':
        handleSignedTransaction(payload.data);
        break;
      
      default:
        Alert.alert(
          'Unsupported QR Type',
          `QR type "${payload.type}" is not supported yet.`,
          [
            { text: 'Try Again', onPress: () => setScanned(false) },
            { text: 'Cancel', onPress: () => router.back() },
          ]
        );
    }
  };

  const handleAddressScanned = (address: string) => {
    Alert.alert(
      'Address Scanned',
      `Do you want to send tokens to this address?\n\n${address}`,
      [
        { text: 'Cancel', onPress: () => setScanned(false) },
        {
          text: 'Send',
          onPress: () => {
            router.push({
              pathname: '/send',
              params: { recipient: address }
            });
          },
        },
      ]
    );
  };

  const handlePaymentRequest = (data: any) => {
    const { to, amount, memo } = data;
    
    Alert.alert(
      'Payment Request',
      `Send ${amount} ETH to:\n${to}${memo ? `\n\nMemo: ${memo}` : ''}`,
      [
        { text: 'Cancel', onPress: () => setScanned(false) },
        {
          text: 'Continue',
          onPress: () => {
            router.push({
              pathname: '/send',
              params: {
                recipient: to,
                amount: amount,
                memo: memo || '',
              }
            });
          },
        },
      ]
    );
  };

  const handleSignedTransaction = (data: any) => {
    // TODO: Implement signed transaction handling
    Alert.alert(
      'Signed Transaction',
      'This QR contains a signed transaction. Do you want to broadcast it?',
      [
        { text: 'Cancel', onPress: () => setScanned(false) },
        {
          text: 'Broadcast',
          onPress: () => {
            // TODO: Implement transaction broadcasting
            Alert.alert('Feature Coming Soon', 'Transaction broadcasting will be available in a future update.');
            setScanned(false);
          },
        },
      ]
    );
  };

  const handleEthereumURI = (uri: string) => {
    try {
      const url = new URL(uri);
      const address = url.pathname;
      const value = url.searchParams.get('value');
      const message = url.searchParams.get('message');

      if (!isValidAddress(address)) {
        throw new Error('Invalid address in URI');
      }

      const amount = value ? (parseInt(value) / Math.pow(10, 18)).toString() : '';

      Alert.alert(
        'Payment URI',
        `Send${amount ? ` ${amount} ETH` : ''} to:\n${address}${message ? `\n\nMessage: ${message}` : ''}`,
        [
          { text: 'Cancel', onPress: () => setScanned(false) },
          {
            text: 'Continue',
            onPress: () => {
              router.push({
                pathname: '/send',
                params: {
                  recipient: address,
                  amount: amount,
                  memo: message || '',
                }
              });
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        'Invalid URI',
        'The Ethereum URI format is not valid.',
        [
          { text: 'Try Again', onPress: () => setScanned(false) },
          { text: 'Cancel', onPress: () => router.back() },
        ]
      );
    }
  };

  const handleManualInput = () => {
    if (!manualInput.trim()) {
      Alert.alert('Error', 'Please enter a QR code data or address');
      return;
    }

    setShowManualInput(false);
    processScannedData(manualInput.trim());
    setManualInput('');
  };

  const handleHistoryItem = (data: string) => {
    processScannedData(data);
  };

  if (hasPermission === null) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.messageText}>Requesting camera permission...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (hasPermission === false) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContent}>
          <Text style={styles.messageText}>
            Camera permission is required to scan QR codes
          </Text>
          <TouchableOpacity style={styles.button} onPress={requestCameraPermission}>
            <Text style={styles.buttonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Scan QR Code</Text>
        <View style={styles.placeholder} />
      </View>

      {/* TODO: Replace with actual camera component */}
      <View style={styles.cameraContainer}>
        <View style={styles.cameraPlaceholder}>
          <Text style={styles.cameraPlaceholderText}>📷</Text>
          <Text style={styles.cameraInstructions}>
            Camera view would appear here
          </Text>
          <Text style={styles.cameraSubInstructions}>
            Point your camera at a QR code to scan
          </Text>
          
          {/* Simulate scan button for demo */}
          <TouchableOpacity 
            style={styles.simulateScanButton}
            onPress={() => {
              // Simulate scanning a sample address
              handleBarCodeScanned({ data: '0x1234567890123456789012345678901234567890' });
            }}
          >
            <Text style={styles.simulateScanText}>Simulate Scan (Demo)</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.scanFrame}>
          <View style={styles.scanCorner} />
          <View style={[styles.scanCorner, styles.scanCornerTopRight]} />
          <View style={[styles.scanCorner, styles.scanCornerBottomLeft]} />
          <View style={[styles.scanCorner, styles.scanCornerBottomRight]} />
        </View>
      </View>

      <View style={styles.controls}>
        <Text style={styles.instructionsText}>
          Position the QR code within the frame to scan
        </Text>

        <View style={styles.controlButtons}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={() => setShowManualInput(true)}
          >
            <Text style={styles.controlButtonText}>✏️ Manual Input</Text>
          </TouchableOpacity>

          {scanHistory.length > 0 && (
            <TouchableOpacity
              style={styles.controlButton}
              onPress={() => {
                // Show scan history
                Alert.alert(
                  'Scan History',
                  'Recent scans:\n\n' + scanHistory.slice(0, 3).map((item, index) => 
                    `${index + 1}. ${item.length > 30 ? item.substring(0, 30) + '...' : item}`
                  ).join('\n'),
                  [
                    { text: 'Close' },
                    { text: 'Clear History', onPress: () => setScanHistory([]) },
                  ]
                );
              }}
            >
              <Text style={styles.controlButtonText}>📋 History</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Manual Input Modal */}
      <Modal
        visible={showManualInput}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowManualInput(false)}>
              <Text style={styles.modalClose}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Manual Input</Text>
            <TouchableOpacity onPress={handleManualInput}>
              <Text style={styles.modalDone}>Done</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalContent}>
            <Text style={styles.inputLabel}>
              Enter QR code data or Ethereum address:
            </Text>
            <TextInput
              style={styles.textInput}
              value={manualInput}
              onChangeText={setManualInput}
              placeholder="0x... or QR code data"
              placeholderTextColor="#999"
              multiline
              numberOfLines={4}
              autoCapitalize="none"
              autoCorrect={false}
            />
            
            <Text style={styles.inputHint}>
              Supported formats:
              {'\n'}• Ethereum addresses (0x...)
              {'\n'}• Payment request QR codes
              {'\n'}• Signed transaction QR codes
            </Text>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#000',
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 50,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  messageText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  cameraPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1a1a1a',
  },
  cameraPlaceholderText: {
    fontSize: 64,
    marginBottom: 20,
  },
  cameraInstructions: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  cameraSubInstructions: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
  },
  simulateScanButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  simulateScanText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  scanFrame: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 250,
    height: 250,
    marginLeft: -125,
    marginTop: -125,
  },
  scanCorner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#007AFF',
    borderWidth: 3,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderRightWidth: 0,
    borderBottomWidth: 0,
  },
  scanCornerTopRight: {
    right: 0,
    borderLeftWidth: 0,
    borderRightWidth: 3,
  },
  scanCornerBottomLeft: {
    bottom: 0,
    borderTopWidth: 0,
    borderBottomWidth: 3,
  },
  scanCornerBottomRight: {
    bottom: 0,
    right: 0,
    borderTopWidth: 0,
    borderLeftWidth: 0,
    borderRightWidth: 3,
    borderBottomWidth: 3,
  },
  controls: {
    backgroundColor: '#000',
    padding: 20,
  },
  instructionsText: {
    color: '#ccc',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  controlButton: {
    backgroundColor: '#333',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    minWidth: 120,
    alignItems: 'center',
  },
  controlButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalClose: {
    color: '#007AFF',
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalDone: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 15,
    fontSize: 14,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    textAlignVertical: 'top',
    marginBottom: 15,
  },
  inputHint: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
});
