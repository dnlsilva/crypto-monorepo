import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Share } from 'react-native';
import { useWallet } from '../../contexts/WalletContext';
import QRCode from 'react-native-qrcode-svg';

export default function ReceiveScreen() {
  const { state } = useWallet();
  const [showQR, setShowQR] = useState(true);

  const handleCopyAddress = async () => {
    if (state.address) {
      // In a real app, you'd use Clipboard from expo-clipboard
      Alert.alert('Address Copied', 'Wallet address copied to clipboard');
    }
  };

  const handleShareAddress = async () => {
    if (state.address) {
      try {
        await Share.share({
          message: `My wallet address: ${state.address}`,
        });
      } catch (error) {
        Alert.alert('Error', 'Failed to share address');
      }
    }
  };

  const handleGenerateQR = () => {
    setShowQR(true);
  };

  if (!state.address) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Receive Crypto</Text>
          <Text style={styles.subtitle}>Generate QR code to receive payments</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No wallet connected</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Receive Crypto</Text>
        <Text style={styles.subtitle}>Share your address or QR code</Text>
      </View>

      <View style={styles.qrContainer}>
        <Text style={styles.qrTitle}>Your Wallet Address</Text>
        <Text style={styles.address}>{state.address}</Text>
        
        {showQR && (
          <View style={styles.qrCodeContainer}>
            <QRCode
              value={state.address}
              size={200}
              color="#000"
              backgroundColor="#fff"
            />
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.actionButton} onPress={handleCopyAddress}>
            <Text style={styles.actionButtonText}>📋 Copy Address</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleShareAddress}>
            <Text style={styles.actionButtonText}>📤 Share</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleGenerateQR}>
            <Text style={styles.actionButtonText}>🔄 Generate QR</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>How to receive crypto:</Text>
        <Text style={styles.infoText}>1. Share your wallet address or QR code</Text>
        <Text style={styles.infoText}>2. Wait for the sender to complete the transaction</Text>
        <Text style={styles.infoText}>3. Check your balance in the Home tab</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#007AFF',
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#E6F4FE',
  },
  qrContainer: {
    margin: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  qrTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  address: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'monospace',
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  qrCodeContainer: {
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
  },
  actionButton: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minWidth: 120,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  infoContainer: {
    margin: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#ff3b30',
    textAlign: 'center',
  },
});
