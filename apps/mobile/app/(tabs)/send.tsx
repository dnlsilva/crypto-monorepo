import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useWallet } from '../../contexts/WalletContext';

export default function SendScreen() {
  const { state, sendTransaction } = useWallet();
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');

  const handleSend = async () => {
    if (!recipient || !amount) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Amount must be greater than 0');
      return;
    }

    try {
      const txHash = await sendTransaction(recipient, amount, memo);
      Alert.alert('Success', `Transaction sent! Hash: ${txHash.slice(0, 10)}...`);
      setRecipient('');
      setAmount('');
      setMemo('');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to send transaction');
    }
  };

  const handleScanQR = () => {
    // TODO: Implement QR scanner
    Alert.alert('QR Scanner', 'QR scanner functionality will be implemented');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Send Crypto</Text>
        <Text style={styles.subtitle}>Transfer your digital assets</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Recipient Address *</Text>
          <TextInput
            style={styles.input}
            value={recipient}
            onChangeText={setRecipient}
            placeholder="Enter recipient address"
            placeholderTextColor="#999"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TouchableOpacity style={styles.qrButton} onPress={handleScanQR}>
            <Text style={styles.qrButtonText}>📷</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Amount (ETH) *</Text>
          <TextInput
            style={styles.input}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.0"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
          <Text style={styles.balanceText}>Balance: {state.balance} ETH</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Memo (Optional)</Text>
          <TextInput
            style={[styles.input, styles.memoInput]}
            value={memo}
            onChangeText={setMemo}
            placeholder="Add a note"
            placeholderTextColor="#999"
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity 
          style={[styles.sendButton, (!recipient || !amount || state.isLoading) && styles.sendButtonDisabled]} 
          onPress={handleSend}
          disabled={!recipient || !amount || state.isLoading}
        >
          <Text style={styles.sendButtonText}>
            {state.isLoading ? 'Sending...' : 'Send Transaction'}
          </Text>
        </TouchableOpacity>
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
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  memoInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  qrButton: {
    position: 'absolute',
    right: 12,
    top: 40,
    padding: 8,
  },
  qrButtonText: {
    fontSize: 20,
  },
  balanceText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
