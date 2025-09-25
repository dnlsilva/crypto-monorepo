import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { useWallet } from '../../contexts/WalletContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Text } from '../../components/ui/Text';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { router } from 'expo-router';

export default function HomeScreen() {
  const { state, refreshBalance, signOut } = useWallet();
  const { theme } = useTheme();

  const handleRefresh = async () => {
    await refreshBalance();
  };

  const handleSignOut = () => {
    signOut();
    router.replace('/onboarding');
  };

  const handleSend = () => {
    router.push('/(tabs)/send');
  };

  const handleReceive = () => {
    router.push('/(tabs)/receive');
  };

  const handleQRScanner = () => {
    router.push('/qr-scanner');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background.secondary }]}>
      <View style={[styles.header, { backgroundColor: theme.colors.primary[500] }]}>
        <Text variant="h2" color="inverse" style={styles.title}>Crypto Wallet</Text>
        <Text variant="body" color="inverse" style={styles.subtitle}>Your digital assets</Text>
      </View>

      <Card variant="elevated" style={styles.balanceCard}>
        <Text variant="label" color="secondary" style={styles.balanceLabel}>Balance</Text>
        <Text variant="h1" color="primary" style={styles.balanceAmount}>
          {state.isLoading ? 'Loading...' : `${state.balance} ETH`}
        </Text>
        <Button 
          variant="ghost" 
          size="sm" 
          onPress={handleRefresh}
          style={styles.refreshButton}
        >
          Refresh
        </Button>
      </Card>

      <View style={styles.actionButtons}>
        <Card variant="default" style={styles.actionButton}>
          <Button variant="ghost" onPress={handleSend} style={styles.actionButtonContent}>
            <Text style={styles.actionButtonIcon}>↗️</Text>
            <Text variant="label" color="primary">Send</Text>
          </Button>
        </Card>

        <Card variant="default" style={styles.actionButton}>
          <Button variant="ghost" onPress={handleReceive} style={styles.actionButtonContent}>
            <Text style={styles.actionButtonIcon}>↙️</Text>
            <Text variant="label" color="primary">Receive</Text>
          </Button>
        </Card>

        <Card variant="default" style={styles.actionButton}>
          <Button variant="ghost" onPress={handleQRScanner} style={styles.actionButtonContent}>
            <Text style={styles.actionButtonIcon}>📷</Text>
            <Text variant="label" color="primary">Scan QR</Text>
          </Button>
        </Card>
      </View>

      <Card variant="outlined" style={styles.walletInfo}>
        <Text variant="h6" color="primary" style={styles.walletInfoTitle}>Wallet Address</Text>
        <Text variant="caption" color="secondary" style={styles.walletAddress}>
          {state.address ? `${state.address.slice(0, 6)}...${state.address.slice(-4)}` : 'Not connected'}
        </Text>
      </Card>

      <Button 
        variant="danger" 
        size="lg" 
        onPress={handleSignOut}
        style={styles.signOutButton}
      >
        Sign Out
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 20,
    paddingTop: 60,
  },
  title: {
    marginBottom: 4,
  },
  subtitle: {
    // Uses theme colors
  },
  balanceCard: {
    margin: 20,
    alignItems: 'center',
  },
  balanceLabel: {
    marginBottom: 8,
  },
  balanceAmount: {
    marginBottom: 16,
  },
  refreshButton: {
    // Uses theme button styles
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    alignItems: 'center',
    minWidth: 80,
  },
  actionButtonContent: {
    alignItems: 'center',
    padding: 20,
  },
  actionButtonIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  walletInfo: {
    margin: 20,
  },
  walletInfoTitle: {
    marginBottom: 8,
  },
  walletAddress: {
    fontFamily: 'monospace',
  },
  signOutButton: {
    margin: 20,
  },
});