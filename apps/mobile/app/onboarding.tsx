import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { useWallet } from '../contexts/WalletContext';
import { useTheme } from '../contexts/ThemeContext';
import { Text } from '../components/ui/Text';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { router } from 'expo-router';

export default function OnboardingScreen() {
  const { createWallet, importWallet } = useWallet();
  const { theme } = useTheme();

  const handleCreateWallet = async () => {
    try {
      await createWallet();
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Error creating wallet:', error);
    }
  };

  const handleImportWallet = () => {
    // TODO: Navigate to import wallet screen
    console.log('Import wallet');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background.primary }]}>
      <View style={styles.content}>
        <Card variant="elevated" style={styles.card}>
          <Text variant="h2" color="primary" align="center" style={styles.title}>
            Welcome to Crypto Wallet
          </Text>
          <Text variant="body" color="secondary" align="center" style={styles.subtitle}>
            Create a new wallet or import an existing one to get started
          </Text>
          
          <View style={styles.buttonContainer}>
            <Button 
              variant="primary" 
              size="lg" 
              onPress={handleCreateWallet}
              style={styles.primaryButton}
            >
              Create New Wallet
            </Button>
            
            <Button 
              variant="outline" 
              size="lg" 
              onPress={handleImportWallet}
              style={styles.secondaryButton}
            >
              Import Existing Wallet
            </Button>
          </View>
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
  },
  title: {
    marginBottom: 16,
  },
  subtitle: {
    marginBottom: 32,
    lineHeight: 24,
  },
  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    width: '100%',
  },
  secondaryButton: {
    width: '100%',
  },
});
