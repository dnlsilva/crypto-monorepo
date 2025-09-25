/**
 * RecoveryScreen Component
 * 
 * Purpose: Import wallet from mnemonic phrase
 * Features: Mnemonic input, validation, wallet restoration
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useWallet } from '../contexts/WalletContext';

export default function RecoveryScreen() {
  const { importWallet } = useWallet();
  const [mnemonic, setMnemonic] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const validateMnemonic = (phrase: string): string[] => {
    const errors: string[] = [];
    const words = phrase.trim().split(/\s+/);

    if (words.length !== 12) {
      errors.push('Recovery phrase must be exactly 12 words');
    }

    // Basic word validation (in real implementation, use BIP-39 wordlist)
    const hasEmptyWords = words.some(word => !word.trim());
    if (hasEmptyWords) {
      errors.push('All words must be filled');
    }

    const hasInvalidChars = words.some(word => !/^[a-z]+$/.test(word.toLowerCase()));
    if (hasInvalidChars) {
      errors.push('Words should only contain letters');
    }

    return errors;
  };

  const handleImport = async () => {
    const trimmedMnemonic = mnemonic.trim().toLowerCase();
    const validationErrors = validateMnemonic(trimmedMnemonic);

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsLoading(true);
    setErrors([]);

    try {
      await importWallet(trimmedMnemonic);
      
      Alert.alert(
        'Wallet Imported!',
        'Your wallet has been successfully restored.',
        [
          {
            text: 'Continue',
            onPress: () => router.replace('/main'),
          },
        ]
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to import wallet';
      setErrors([errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasteExample = () => {
    // Example mnemonic for testing (this is a well-known test mnemonic)
    const exampleMnemonic = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
    setMnemonic(exampleMnemonic);
  };

  const words = mnemonic.trim().split(/\s+/).filter(word => word.length > 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Import Wallet</Text>
          <Text style={styles.subtitle}>
            Enter your 12-word recovery phrase to restore your wallet
          </Text>
        </View>

        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>Recovery Phrase</Text>
          <TextInput
            style={[styles.textInput, errors.length > 0 && styles.textInputError]}
            value={mnemonic}
            onChangeText={(text) => {
              setMnemonic(text);
              setErrors([]);
            }}
            placeholder="Enter your 12-word recovery phrase..."
            placeholderTextColor="#999"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
          />
          
          <View style={styles.inputFooter}>
            <Text style={styles.wordCount}>
              Words: {words.length}/12
            </Text>
            <TouchableOpacity onPress={handlePasteExample} style={styles.exampleButton}>
              <Text style={styles.exampleButtonText}>Use Example</Text>
            </TouchableOpacity>
          </View>

          {errors.length > 0 && (
            <View style={styles.errorContainer}>
              {errors.map((error, index) => (
                <Text key={index} style={styles.errorText}>
                  • {error}
                </Text>
              ))}
            </View>
          )}
        </View>

        {words.length > 0 && (
          <View style={styles.previewSection}>
            <Text style={styles.previewTitle}>Preview ({words.length} words)</Text>
            <View style={styles.wordsPreview}>
              {Array.from({ length: 12 }).map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.wordPreview,
                    index < words.length && styles.wordPreviewFilled
                  ]}
                >
                  <Text style={styles.wordPreviewNumber}>{index + 1}</Text>
                  <Text style={styles.wordPreviewText}>
                    {words[index] || '---'}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.importButton,
            (words.length !== 12 || isLoading) && styles.importButtonDisabled
          ]}
          onPress={handleImport}
          disabled={words.length !== 12 || isLoading}
        >
          <Text style={styles.importButtonText}>
            {isLoading ? 'Importing Wallet...' : 'Import Wallet'}
          </Text>
        </TouchableOpacity>

        <View style={styles.securityNotice}>
          <Text style={styles.securityTitle}>🔒 Security Notice</Text>
          <View style={styles.securityList}>
            <Text style={styles.securityItem}>
              • Only enter your recovery phrase on trusted devices
            </Text>
            <Text style={styles.securityItem}>
              • Make sure no one else can see your screen
            </Text>
            <Text style={styles.securityItem}>
              • Never share your recovery phrase with anyone
            </Text>
            <Text style={styles.securityItem}>
              • This app does not store your phrase on our servers
            </Text>
          </View>
        </View>

        <View style={styles.helpSection}>
          <Text style={styles.helpTitle}>Need Help?</Text>
          <Text style={styles.helpText}>
            If you're having trouble importing your wallet, make sure:
            {'\n'}• You have the correct 12-word phrase
            {'\n'}• All words are spelled correctly
            {'\n'}• Words are separated by spaces
            {'\n'}• You're using the phrase from the same wallet app
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 30,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
  },
  backButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
  inputSection: {
    marginBottom: 30,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  textInput: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minHeight: 100,
    fontFamily: 'monospace',
  },
  textInputError: {
    borderColor: '#DC3545',
    backgroundColor: '#FFF5F5',
  },
  inputFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  wordCount: {
    fontSize: 14,
    color: '#666',
  },
  exampleButton: {
    backgroundColor: '#E3F2FD',
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  exampleButtonText: {
    fontSize: 12,
    color: '#1976D2',
    fontWeight: '500',
  },
  errorContainer: {
    backgroundColor: '#FFF5F5',
    borderColor: '#FFCDD2',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginTop: 10,
  },
  errorText: {
    fontSize: 14,
    color: '#DC3545',
    marginBottom: 4,
  },
  previewSection: {
    marginBottom: 30,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  wordsPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  wordPreview: {
    backgroundColor: '#F8F9FA',
    borderRadius: 6,
    padding: 8,
    width: '31%',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  wordPreviewFilled: {
    backgroundColor: '#E3F2FD',
    borderColor: '#BBDEFB',
  },
  wordPreviewNumber: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500',
    marginRight: 6,
    minWidth: 12,
  },
  wordPreviewText: {
    fontSize: 12,
    color: '#333',
    fontFamily: 'monospace',
    flex: 1,
  },
  importButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 30,
  },
  importButtonDisabled: {
    backgroundColor: '#C0C0C0',
  },
  importButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  securityNotice: {
    backgroundColor: '#E8F5E8',
    borderColor: '#C3E6C3',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  securityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 10,
  },
  securityList: {
    gap: 6,
  },
  securityItem: {
    fontSize: 12,
    color: '#2E7D32',
    lineHeight: 16,
  },
  helpSection: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  helpTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
});
