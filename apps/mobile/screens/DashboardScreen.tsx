/**
 * DashboardScreen Component
 * 
 * Purpose: Show account balance and recent transactions
 * Features: Balance display, address, transaction history, pull-to-refresh
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  Clipboard,
  SafeAreaView,
} from 'react-native';
import { router } from 'expo-router';
import { useWallet } from '../contexts/WalletContext';
import { formatBalance, truncateAddress, formatDate } from '../utils/format';
import { TransactionItem } from '../types';

export default function DashboardScreen() {
  const { state, transactions, refreshBalance } = useWallet();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (state.isInitialized) {
      refreshBalance();
    }
  }, [state.isInitialized]);

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshBalance();
    } catch (error) {
      Alert.alert('Error', 'Failed to refresh balance');
    } finally {
      setRefreshing(false);
    }
  };

  const copyAddress = () => {
    if (state.address) {
      Clipboard.setString(state.address);
      Alert.alert('Copied', 'Address copied to clipboard');
    }
  };

  const handleSend = () => {
    router.push('/send');
  };

  const handleReceive = () => {
    router.push('/receive');
  };

  const handleTransactionPress = (txHash: string) => {
    router.push({
      pathname: '/transaction-details',
      params: { txHash }
    });
  };

  if (!state.isInitialized) {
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
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Welcome back!</Text>
          <TouchableOpacity onPress={copyAddress} style={styles.addressContainer}>
            <Text style={styles.addressLabel}>Your Address</Text>
            <Text style={styles.address}>{truncateAddress(state.address || '')}</Text>
            <Text style={styles.copyHint}>Tap to copy</Text>
          </TouchableOpacity>
        </View>

        {/* Balance Card */}
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>
            {formatBalance(state.balance)} ETH
          </Text>
          <Text style={styles.balanceUsd}>
            ≈ ${(parseFloat(formatBalance(state.balance)) * 2000).toFixed(2)} USD
          </Text>
          
          {state.error && (
            <Text style={styles.errorText}>{state.error}</Text>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity style={styles.actionButton} onPress={handleSend}>
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>↗</Text>
            </View>
            <Text style={styles.actionButtonText}>Send</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={handleReceive}>
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>↙</Text>
            </View>
            <Text style={styles.actionButtonText}>Receive</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => router.push('/qr-scanner')}
          >
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>📱</Text>
            </View>
            <Text style={styles.actionButtonText}>Scan QR</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Transactions */}
        <View style={styles.transactionsSection}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          
          {transactions.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateIcon}>📝</Text>
              <Text style={styles.emptyStateText}>No transactions yet</Text>
              <Text style={styles.emptyStateSubtext}>
                Your transaction history will appear here
              </Text>
            </View>
          ) : (
            <View style={styles.transactionsList}>
              {transactions.slice(0, 10).map((tx) => (
                <TransactionListItem
                  key={tx.txHash}
                  transaction={tx}
                  currentAddress={state.address || ''}
                  onPress={() => handleTransactionPress(tx.txHash)}
                />
              ))}
              
              {transactions.length > 10 && (
                <TouchableOpacity style={styles.viewAllButton}>
                  <Text style={styles.viewAllText}>View All Transactions</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

interface TransactionListItemProps {
  transaction: TransactionItem;
  currentAddress: string;
  onPress: () => void;
}

function TransactionListItem({ transaction, currentAddress, onPress }: TransactionListItemProps) {
  const isOutgoing = transaction.from.toLowerCase() === currentAddress.toLowerCase();
  const amount = formatBalance(transaction.amount);
  const address = isOutgoing ? transaction.to : transaction.from;

  const getStatusColor = () => {
    switch (transaction.status) {
      case 'included':
        return '#28A745';
      case 'pending':
        return '#FFC107';
      case 'failed':
        return '#DC3545';
      default:
        return '#666';
    }
  };

  const getStatusIcon = () => {
    switch (transaction.status) {
      case 'included':
        return '✅';
      case 'pending':
        return '⏳';
      case 'failed':
        return '❌';
      default:
        return '❓';
    }
  };

  return (
    <TouchableOpacity style={styles.transactionItem} onPress={onPress}>
      <View style={styles.transactionIcon}>
        <Text style={styles.transactionIconText}>
          {isOutgoing ? '↗' : '↙'}
        </Text>
      </View>
      
      <View style={styles.transactionDetails}>
        <View style={styles.transactionHeader}>
          <Text style={styles.transactionType}>
            {isOutgoing ? 'Sent' : 'Received'}
          </Text>
          <Text style={[styles.transactionAmount, { color: isOutgoing ? '#DC3545' : '#28A745' }]}>
            {isOutgoing ? '-' : '+'}{amount} ETH
          </Text>
        </View>
        
        <View style={styles.transactionSubHeader}>
          <Text style={styles.transactionAddress}>
            {isOutgoing ? 'To: ' : 'From: '}{truncateAddress(address)}
          </Text>
          <View style={styles.transactionStatus}>
            <Text style={styles.statusIcon}>{getStatusIcon()}</Text>
            <Text style={[styles.statusText, { color: getStatusColor() }]}>
              {transaction.status}
            </Text>
          </View>
        </View>
        
        <Text style={styles.transactionDate}>
          {formatDate(transaction.timestamp)}
        </Text>
        
        {transaction.memo && (
          <Text style={styles.transactionMemo} numberOfLines={1}>
            {transaction.memo}
          </Text>
        )}
      </View>
    </TouchableOpacity>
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
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  addressContainer: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  addressLabel: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: '500',
    marginBottom: 5,
  },
  address: {
    fontSize: 16,
    color: '#0D47A1',
    fontWeight: '600',
    marginBottom: 5,
  },
  copyHint: {
    fontSize: 12,
    color: '#1976D2',
    opacity: 0.7,
  },
  balanceCard: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  balanceUsd: {
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    fontSize: 14,
    color: '#DC3545',
    marginTop: 10,
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 20,
    marginBottom: 30,
  },
  actionButton: {
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 10,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionIconText: {
    fontSize: 24,
    color: '#fff',
  },
  actionButtonText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  transactionsSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  emptyState: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  transactionsList: {
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  transactionItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  transactionIconText: {
    fontSize: 18,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  transactionType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  transactionSubHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  transactionAddress: {
    fontSize: 14,
    color: '#666',
  },
  transactionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  transactionMemo: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  viewAllButton: {
    padding: 16,
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  viewAllText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
});
