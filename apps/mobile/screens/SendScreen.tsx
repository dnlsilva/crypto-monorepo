/**
 * SendScreen Component
 * 
 * Purpose: Send tokens to other addresses
 * Features: Address input, amount validation, QR generation, transaction signing
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  ScrollView,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { useWallet } from '../contexts/WalletContext';
import { formatBalance, parseAmount, isValidAddress, isValidAmount } from '../utils/format';
import { SendFormData } from '../types';

export default function SendScreen() {
  const { state, sendTransaction } = useWallet();
  const [formData, setFormData] = useState<SendFormData>({
    recipient: '',
    amount: '',
    memo: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [generatedQR, setGeneratedQR] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<SendFormData>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<SendFormData> = {};

    // Validate recipient address
    if (!formData.recipient.trim()) {
      newErrors.recipient = 'Recipient address is required';
    } else if (!isValidAddress(formData.recipient)) {
      newErrors.recipient = 'Invalid address format';
    }

    // Validate amount
    if (!formData.amount.trim()) {
      newErrors.amount = 'Amount is required';
    } else {
      const amountValidation = isValidAmount(formData.amount, state.balance);
      if (!amountValidation.isValid) {
        newErrors.amount = amountValidation.error;
      }
    }

    // Validate memo length
    if (formData.memo.length > 256) {
      newErrors.memo = 'Memo must be less than 256 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSendDirect = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const txHash = await sendTransaction(
        formData.recipient,
        parseAmount(formData.amount),
        formData.memo || undefined
      );

      Alert.alert(
        'Transaction Sent!',
        `Transaction submitted successfully.\nHash: ${txHash}`,
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to send transaction');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateQR = () => {
    if (!validateForm()) return;

    // TODO: Implement actual QR generation using @crypto-monorepo/sdk
    // This is a placeholder implementation
    const qrPayload = {
      type: 'payment_request',
      data: {
        to: formData.recipient,
        amount: parseAmount(formData.amount),
        memo: formData.memo,
      },
      version: '1.0',
    };

    setGeneratedQR(JSON.stringify(qrPayload));
    setShowQRModal(true);
  };

  const handleScanQR = () => {
    router.push('/qr-scanner');
  };

  const handleMaxAmount = () => {
    const maxAmount = formatBalance(state.balance);
    setFormData(prev => ({ ...prev, amount: maxAmount }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Send Tokens</Text>
          <Text style={styles.balance}>
            Available: {formatBalance(state.balance)} ETH
          </Text>
        </View>

        <View style={styles.form}>
          {/* Recipient Address */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Recipient Address</Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.input, errors.recipient && styles.inputError]}
                value={formData.recipient}
                onChangeText={(text) => setFormData(prev => ({ ...prev, recipient: text }))}
                placeholder="0x1234567890123456789012345678901234567890"
                placeholderTextColor="#999"
                multiline
                numberOfLines={2}
              />
              <TouchableOpacity style={styles.scanButton} onPress={handleScanQR}>
                <Text style={styles.scanButtonText}>📱</Text>
              </TouchableOpacity>
            </View>
            {errors.recipient && (
              <Text style={styles.errorText}>{errors.recipient}</Text>
            )}
          </View>

          {/* Amount */}
          <View style={styles.inputGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Amount (ETH)</Text>
              <TouchableOpacity onPress={handleMaxAmount}>
                <Text style={styles.maxButton}>MAX</Text>
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.input, errors.amount && styles.inputError]}
              value={formData.amount}
              onChangeText={(text) => setFormData(prev => ({ ...prev, amount: text }))}
              placeholder="0.0"
              placeholderTextColor="#999"
              keyboardType="decimal-pad"
            />
            {errors.amount && (
              <Text style={styles.errorText}>{errors.amount}</Text>
            )}
          </View>

          {/* Memo */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Memo (Optional)</Text>
            <TextInput
              style={[styles.input, styles.memoInput]}
              value={formData.memo}
              onChangeText={(text) => setFormData(prev => ({ ...prev, memo: text }))}
              placeholder="Add a note..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={3}
              maxLength={256}
            />
            <Text style={styles.characterCount}>
              {formData.memo.length}/256
            </Text>
            {errors.memo && (
              <Text style={styles.errorText}>{errors.memo}</Text>
            )}
          </View>

          {/* Transaction Summary */}
          {formData.recipient && formData.amount && (
            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>Transaction Summary</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>To:</Text>
                <Text style={styles.summaryValue} numberOfLines={1}>
                  {formData.recipient}
                </Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Amount:</Text>
                <Text style={styles.summaryValue}>{formData.amount} ETH</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Est. Fee:</Text>
                <Text style={styles.summaryValue}>0.001 ETH</Text>
              </View>
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total:</Text>
                <Text style={styles.totalValue}>
                  {(parseFloat(formData.amount) + 0.001).toFixed(4)} ETH
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleGenerateQR}
            disabled={isLoading}
          >
            <Text style={styles.secondaryButtonText}>Generate QR Code</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleSendDirect}
            disabled={isLoading}
          >
            <Text style={styles.primaryButtonText}>
              {isLoading ? 'Sending...' : 'Send Transaction'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Security Warning */}
        <View style={styles.warning}>
          <Text style={styles.warningTitle}>⚠️ Security Reminder</Text>
          <Text style={styles.warningText}>
            • Double-check the recipient address
            {'\n'}• Transactions cannot be reversed
            {'\n'}• Only send to trusted addresses
          </Text>
        </View>
      </ScrollView>

      {/* QR Code Modal */}
      <Modal
        visible={showQRModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Payment QR Code</Text>
            <TouchableOpacity onPress={() => setShowQRModal(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.qrContainer}>
            {/* TODO: Replace with actual QR code component */}
            <View style={styles.qrPlaceholder}>
              <Text style={styles.qrPlaceholderText}>QR Code</Text>
              <Text style={styles.qrPlaceholderSubtext}>
                {formData.amount} ETH to{'\n'}
                {formData.recipient.slice(0, 10)}...
              </Text>
            </View>

            <Text style={styles.qrInstructions}>
              Share this QR code with the sender to request payment
            </Text>

            <TouchableOpacity style={styles.shareButton}>
              <Text style={styles.shareButtonText}>Share QR Code</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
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
  balance: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  maxButton: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  inputError: {
    borderColor: '#DC3545',
  },
  memoInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  scanButton: {
    marginLeft: 12,
    backgroundColor: '#007AFF',
    borderRadius: 12,
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanButtonText: {
    fontSize: 20,
  },
  errorText: {
    fontSize: 14,
    color: '#DC3545',
    marginTop: 8,
  },
  characterCount: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
    marginTop: 4,
  },
  summary: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginTop: 10,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 8,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  actions: {
    padding: 20,
    gap: 12,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  warning: {
    margin: 20,
    backgroundColor: '#FFF3CD',
    borderColor: '#FFEAA7',
    borderWidth: 1,
    borderRadius: 8,
    padding: 15,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 8,
  },
  warningText: {
    fontSize: 12,
    color: '#856404',
    lineHeight: 18,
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
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalClose: {
    fontSize: 18,
    color: '#666',
  },
  qrContainer: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrPlaceholder: {
    width: 250,
    height: 250,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  qrPlaceholderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  qrPlaceholderSubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  qrInstructions: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  shareButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
