/**
 * ReceiveScreen Component
 * 
 * Purpose: Receive tokens from other users
 * Features: Address QR display, payment request QR, share functionality
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  Clipboard,
  Share,
  TextInput,
} from 'react-native';
import { useWallet } from '../contexts/WalletContext';
import { truncateAddress } from '../utils/format';

export default function ReceiveScreen() {
  const { state } = useWallet();
  const [requestAmount, setRequestAmount] = useState('');
  const [requestMemo, setRequestMemo] = useState('');
  const [showPaymentRequest, setShowPaymentRequest] = useState(false);

  const copyAddress = async () => {
    if (state.address) {
      await Clipboard.setString(state.address);
      Alert.alert('Copied!', 'Address copied to clipboard');
    }
  };

  const shareAddress = async () => {
    if (state.address) {
      try {
        await Share.share({
          message: `My wallet address: ${state.address}`,
          title: 'Wallet Address',
        });
      } catch (error) {
        console.error('Error sharing address:', error);
      }
    }
  };

  const generatePaymentRequest = () => {
    if (!requestAmount.trim()) {
      Alert.alert('Error', 'Please enter an amount for the payment request');
      return;
    }

    const amount = parseFloat(requestAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setShowPaymentRequest(true);
  };

  const sharePaymentRequest = async () => {
    if (!state.address || !requestAmount) return;

    const paymentUrl = `ethereum:${state.address}?value=${parseFloat(requestAmount) * Math.pow(10, 18)}${requestMemo ? `&message=${encodeURIComponent(requestMemo)}` : ''}`;
    
    try {
      await Share.share({
        message: `Payment Request: ${requestAmount} ETH\nTo: ${state.address}${requestMemo ? `\nMemo: ${requestMemo}` : ''}`,
        title: 'Payment Request',
      });
    } catch (error) {
      console.error('Error sharing payment request:', error);
    }
  };

  const resetPaymentRequest = () => {
    setRequestAmount('');
    setRequestMemo('');
    setShowPaymentRequest(false);
  };

  if (!state.isInitialized || !state.address) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading wallet...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Receive Tokens</Text>
          <Text style={styles.subtitle}>
            Share your address or create a payment request
          </Text>
        </View>

        {!showPaymentRequest ? (
          <>
            {/* Address QR Section */}
            <View style={styles.qrSection}>
              <Text style={styles.sectionTitle}>Your Wallet Address</Text>
              
              {/* TODO: Replace with actual QR code component */}
              <View style={styles.qrContainer}>
                <View style={styles.qrPlaceholder}>
                  <Text style={styles.qrPlaceholderText}>QR Code</Text>
                  <Text style={styles.qrPlaceholderSubtext}>
                    {truncateAddress(state.address, 8, 8)}
                  </Text>
                </View>
              </View>

              <View style={styles.addressContainer}>
                <Text style={styles.addressLabel}>Address:</Text>
                <Text style={styles.address} numberOfLines={2}>
                  {state.address}
                </Text>
              </View>

              <View style={styles.addressActions}>
                <TouchableOpacity style={styles.actionButton} onPress={copyAddress}>
                  <Text style={styles.actionButtonText}>📋 Copy</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionButton} onPress={shareAddress}>
                  <Text style={styles.actionButtonText}>📤 Share</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Payment Request Section */}
            <View style={styles.paymentRequestSection}>
              <Text style={styles.sectionTitle}>Create Payment Request</Text>
              <Text style={styles.sectionSubtitle}>
                Generate a QR code with a specific amount
              </Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Amount (ETH)</Text>
                <TextInput
                  style={styles.input}
                  value={requestAmount}
                  onChangeText={setRequestAmount}
                  placeholder="0.0"
                  placeholderTextColor="#999"
                  keyboardType="decimal-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Memo (Optional)</Text>
                <TextInput
                  style={[styles.input, styles.memoInput]}
                  value={requestMemo}
                  onChangeText={setRequestMemo}
                  placeholder="What is this payment for?"
                  placeholderTextColor="#999"
                  multiline
                  numberOfLines={2}
                  maxLength={100}
                />
                <Text style={styles.characterCount}>
                  {requestMemo.length}/100
                </Text>
              </View>

              <TouchableOpacity
                style={styles.generateButton}
                onPress={generatePaymentRequest}
              >
                <Text style={styles.generateButtonText}>
                  Generate Payment Request
                </Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          /* Payment Request QR */
          <View style={styles.paymentRequestQR}>
            <Text style={styles.sectionTitle}>Payment Request</Text>
            
            {/* TODO: Replace with actual QR code component */}
            <View style={styles.qrContainer}>
              <View style={styles.qrPlaceholder}>
                <Text style={styles.qrPlaceholderText}>Payment QR</Text>
                <Text style={styles.qrPlaceholderSubtext}>
                  {requestAmount} ETH
                </Text>
              </View>
            </View>

            <View style={styles.requestDetails}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Amount:</Text>
                <Text style={styles.detailValue}>{requestAmount} ETH</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>To:</Text>
                <Text style={styles.detailValue} numberOfLines={1}>
                  {truncateAddress(state.address)}
                </Text>
              </View>
              {requestMemo && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Memo:</Text>
                  <Text style={styles.detailValue}>{requestMemo}</Text>
                </View>
              )}
            </View>

            <View style={styles.requestActions}>
              <TouchableOpacity
                style={styles.shareRequestButton}
                onPress={sharePaymentRequest}
              >
                <Text style={styles.shareRequestButtonText}>
                  📤 Share Request
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.resetButton}
                onPress={resetPaymentRequest}
              >
                <Text style={styles.resetButtonText}>Create New Request</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Instructions */}
        <View style={styles.instructions}>
          <Text style={styles.instructionsTitle}>💡 How to Receive</Text>
          <View style={styles.instructionsList}>
            <Text style={styles.instructionItem}>
              • Share your address QR code for simple transfers
            </Text>
            <Text style={styles.instructionItem}>
              • Create payment requests with specific amounts
            </Text>
            <Text style={styles.instructionItem}>
              • Senders can scan your QR code to auto-fill transaction details
            </Text>
            <Text style={styles.instructionItem}>
              • Always verify the sender before expecting payments
            </Text>
          </View>
        </View>

        {/* Security Notice */}
        <View style={styles.securityNotice}>
          <Text style={styles.securityTitle}>🔒 Security Notice</Text>
          <Text style={styles.securityText}>
            Your address is public and safe to share. However, never share your recovery phrase or private keys with anyone.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  qrSection: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  qrContainer: {
    marginBottom: 20,
  },
  qrPlaceholder: {
    width: 200,
    height: 200,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
  },
  qrPlaceholderText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  qrPlaceholderSubtext: {
    fontSize: 12,
    color: '#999',
    textAlign: 'center',
  },
  addressContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    width: '100%',
  },
  addressLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 5,
  },
  address: {
    fontSize: 14,
    color: '#333',
    fontFamily: 'monospace',
  },
  addressActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 20,
    flex: 1,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  paymentRequestSection: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  memoInput: {
    height: 60,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 4,
  },
  generateButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  paymentRequestQR: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  requestDetails: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
    width: '100%',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  requestActions: {
    width: '100%',
    gap: 10,
  },
  shareRequestButton: {
    backgroundColor: '#28A745',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  shareRequestButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  instructions: {
    backgroundColor: '#E3F2FD',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 15,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 10,
  },
  instructionsList: {
    gap: 5,
  },
  instructionItem: {
    fontSize: 14,
    color: '#1976D2',
    lineHeight: 20,
  },
  securityNotice: {
    backgroundColor: '#FFF3CD',
    borderColor: '#FFEAA7',
    borderWidth: 1,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 8,
    padding: 15,
  },
  securityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 8,
  },
  securityText: {
    fontSize: 12,
    color: '#856404',
    lineHeight: 18,
  },
});
