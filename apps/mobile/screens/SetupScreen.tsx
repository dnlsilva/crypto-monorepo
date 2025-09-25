/**
 * SetupScreen Component
 * 
 * Purpose: Show mnemonic backup instructions after wallet creation
 * Features: Display mnemonic, backup verification, security warnings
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
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

export default function SetupScreen() {
  const { mnemonic } = useLocalSearchParams<{ mnemonic: string }>();
  const [isRevealed, setIsRevealed] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const mnemonicWords = mnemonic?.split(' ') || [];

  const handleRevealMnemonic = () => {
    Alert.alert(
      'Security Warning',
      'Make sure no one else can see your screen. Your recovery phrase is the only way to restore your wallet.',
      [
        { text: 'Cancel' },
        { text: 'I Understand', onPress: () => setIsRevealed(true) },
      ]
    );
  };

  const handleConfirmBackup = () => {
    setIsConfirmed(true);
    Alert.alert(
      'Backup Confirmed',
      'Your wallet is now set up! Keep your recovery phrase safe.',
      [
        {
          text: 'Continue',
          onPress: () => router.replace('/main'),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Backup Your Wallet</Text>
          <Text style={styles.subtitle}>
            Write down your 12-word recovery phrase and store it safely offline
          </Text>
        </View>

        <View style={styles.warningBox}>
          <Text style={styles.warningTitle}>⚠️ Important Security Information</Text>
          <View style={styles.warningList}>
            <Text style={styles.warningItem}>
              • Your recovery phrase is the ONLY way to restore your wallet
            </Text>
            <Text style={styles.warningItem}>
              • Write it down on paper and store it in a secure location
            </Text>
            <Text style={styles.warningItem}>
              • Never share it with anyone or store it digitally
            </Text>
            <Text style={styles.warningItem}>
              • Anyone with your recovery phrase can access your funds
            </Text>
          </View>
        </View>

        <View style={styles.mnemonicSection}>
          <Text style={styles.mnemonicTitle}>Your Recovery Phrase</Text>
          
          {!isRevealed ? (
            <View style={styles.revealContainer}>
              <Text style={styles.revealText}>
                Tap below to reveal your recovery phrase
              </Text>
              <TouchableOpacity
                style={styles.revealButton}
                onPress={handleRevealMnemonic}
              >
                <Text style={styles.revealButtonText}>👁️ Reveal Phrase</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.mnemonicContainer}>
              {mnemonicWords.map((word, index) => (
                <View key={index} style={styles.wordContainer}>
                  <Text style={styles.wordNumber}>{index + 1}</Text>
                  <Text style={styles.word}>{word}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {isRevealed && (
          <View style={styles.instructions}>
            <Text style={styles.instructionsTitle}>📝 Backup Instructions</Text>
            <View style={styles.instructionsList}>
              <Text style={styles.instructionItem}>
                1. Write down all 12 words in the exact order shown
              </Text>
              <Text style={styles.instructionItem}>
                2. Double-check each word for spelling accuracy
              </Text>
              <Text style={styles.instructionItem}>
                3. Store the paper in a secure, fireproof location
              </Text>
              <Text style={styles.instructionItem}>
                4. Consider making multiple copies stored separately
              </Text>
              <Text style={styles.instructionItem}>
                5. Never take a screenshot or photo of your phrase
              </Text>
            </View>
          </View>
        )}

        {isRevealed && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirmBackup}
            >
              <Text style={styles.confirmButtonText}>
                ✅ I Have Safely Backed Up My Phrase
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.laterButton}
              onPress={() => {
                Alert.alert(
                  'Backup Later?',
                  'You can backup your wallet anytime from Settings. However, we strongly recommend doing it now.',
                  [
                    { text: 'Backup Now' },
                    { 
                      text: 'Later', 
                      style: 'destructive',
                      onPress: () => router.replace('/main')
                    },
                  ]
                );
              }}
            >
              <Text style={styles.laterButtonText}>I'll Do This Later</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Lost your recovery phrase? There's no way to recover it. 
            Make sure to store it safely before continuing.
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
    alignItems: 'center',
    marginBottom: 30,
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
    textAlign: 'center',
    lineHeight: 24,
  },
  warningBox: {
    backgroundColor: '#FFF3CD',
    borderColor: '#FFEAA7',
    borderWidth: 1,
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#856404',
    marginBottom: 15,
  },
  warningList: {
    gap: 8,
  },
  warningItem: {
    fontSize: 14,
    color: '#856404',
    lineHeight: 20,
  },
  mnemonicSection: {
    marginBottom: 30,
  },
  mnemonicTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 20,
  },
  revealContainer: {
    alignItems: 'center',
    padding: 40,
  },
  revealText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  revealButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  revealButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  mnemonicContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  wordContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 8,
    padding: 12,
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  wordNumber: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
    marginRight: 8,
    minWidth: 20,
  },
  word: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    fontFamily: 'monospace',
  },
  instructions: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976D2',
    marginBottom: 15,
  },
  instructionsList: {
    gap: 10,
  },
  instructionItem: {
    fontSize: 14,
    color: '#1976D2',
    lineHeight: 20,
  },
  actions: {
    gap: 15,
    marginBottom: 30,
  },
  confirmButton: {
    backgroundColor: '#28A745',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  laterButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#DC3545',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  laterButtonText: {
    color: '#DC3545',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
  },
});
