/**
 * SettingsScreen Component
 * 
 * Purpose: App configuration and security settings
 * Features: Security settings, wallet management, app preferences, about section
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
  Switch,
} from 'react-native';
import { router } from 'expo-router';
import { useWallet } from '../contexts/WalletContext';
import { truncateAddress } from '../utils/format';

export default function SettingsScreen() {
  const { state, signOut } = useWallet();
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [hideBalance, setHideBalance] = useState(false);
  const [autoLockEnabled, setAutoLockEnabled] = useState(true);

  const handleBackupWallet = () => {
    Alert.alert(
      'Backup Wallet',
      'This will show your recovery phrase. Make sure no one else can see your screen.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Continue',
          onPress: () => router.push('/backup'),
        },
      ]
    );
  };

  const handleDeleteWallet = () => {
    Alert.alert(
      'Delete Wallet',
      'This will permanently delete your wallet from this device. Make sure you have backed up your recovery phrase.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Final Warning',
              'Are you absolutely sure? This action cannot be undone.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete Forever',
                  style: 'destructive',
                  onPress: signOut,
                },
              ]
            );
          },
        },
      ]
    );
  };

  const handleExportPrivateKey = () => {
    Alert.alert(
      'Export Private Key',
      'WARNING: Your private key provides full access to your wallet. Only export if you know what you\'re doing.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'I Understand',
          onPress: () => {
            // TODO: Implement private key export
            Alert.alert('Feature Coming Soon', 'Private key export will be available in a future update.');
          },
        },
      ]
    );
  };

  const showTermsOfService = () => {
    Alert.alert('Terms of Service', 'Terms of Service content would be displayed here.');
  };

  const showPrivacyPolicy = () => {
    Alert.alert('Privacy Policy', 'Privacy Policy content would be displayed here.');
  };

  const showSupport = () => {
    Alert.alert(
      'Support',
      'Need help? Contact us at:\n\nsupport@cryptowallet.com\n\nOr visit our FAQ at:\nhttps://cryptowallet.com/faq'
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* Wallet Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Wallet Information</Text>
          <View style={styles.walletInfo}>
            <Text style={styles.walletLabel}>Address:</Text>
            <Text style={styles.walletAddress}>
              {truncateAddress(state.address || '')}
            </Text>
          </View>
        </View>

        {/* Security Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Security</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Biometric Authentication</Text>
              <Text style={styles.settingDescription}>
                Use Face ID or Touch ID to unlock the app
              </Text>
            </View>
            <Switch
              value={biometricEnabled}
              onValueChange={setBiometricEnabled}
              trackColor={{ false: '#E0E0E0', true: '#007AFF' }}
              thumbColor={biometricEnabled ? '#fff' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Auto-Lock</Text>
              <Text style={styles.settingDescription}>
                Automatically lock the app after 5 minutes of inactivity
              </Text>
            </View>
            <Switch
              value={autoLockEnabled}
              onValueChange={setAutoLockEnabled}
              trackColor={{ false: '#E0E0E0', true: '#007AFF' }}
              thumbColor={autoLockEnabled ? '#fff' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Hide Balance</Text>
              <Text style={styles.settingDescription}>
                Hide balance on the dashboard screen
              </Text>
            </View>
            <Switch
              value={hideBalance}
              onValueChange={setHideBalance}
              trackColor={{ false: '#E0E0E0', true: '#007AFF' }}
              thumbColor={hideBalance ? '#fff' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Wallet Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Wallet Management</Text>
          
          <TouchableOpacity style={styles.menuItem} onPress={handleBackupWallet}>
            <Text style={styles.menuItemIcon}>🔐</Text>
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemText}>Backup Wallet</Text>
              <Text style={styles.menuItemDescription}>
                View your recovery phrase
              </Text>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleExportPrivateKey}>
            <Text style={styles.menuItemIcon}>🔑</Text>
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemText}>Export Private Key</Text>
              <Text style={styles.menuItemDescription}>
                Advanced users only
              </Text>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.menuItem, styles.dangerMenuItem]} 
            onPress={handleDeleteWallet}
          >
            <Text style={styles.menuItemIcon}>🗑️</Text>
            <View style={styles.menuItemContent}>
              <Text style={[styles.menuItemText, styles.dangerText]}>
                Delete Wallet
              </Text>
              <Text style={styles.menuItemDescription}>
                Permanently remove from this device
              </Text>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* App Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuItemIcon}>💱</Text>
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemText}>Currency Display</Text>
              <Text style={styles.menuItemDescription}>USD</Text>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuItemIcon}>🌐</Text>
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemText}>Language</Text>
              <Text style={styles.menuItemDescription}>English</Text>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuItemIcon}>🎨</Text>
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemText}>Theme</Text>
              <Text style={styles.menuItemDescription}>Light</Text>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          
          <View style={styles.menuItem}>
            <Text style={styles.menuItemIcon}>📱</Text>
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemText}>App Version</Text>
              <Text style={styles.menuItemDescription}>1.0.0</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.menuItem} onPress={showTermsOfService}>
            <Text style={styles.menuItemIcon}>📄</Text>
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemText}>Terms of Service</Text>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={showPrivacyPolicy}>
            <Text style={styles.menuItemIcon}>🔒</Text>
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemText}>Privacy Policy</Text>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={showSupport}>
            <Text style={styles.menuItemIcon}>💬</Text>
            <View style={styles.menuItemContent}>
              <Text style={styles.menuItemText}>Support</Text>
              <Text style={styles.menuItemDescription}>
                Get help and contact us
              </Text>
            </View>
            <Text style={styles.menuItemArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Security Warning */}
        <View style={styles.securityWarning}>
          <Text style={styles.warningTitle}>🔒 Security Reminder</Text>
          <Text style={styles.warningText}>
            • Never share your recovery phrase or private keys
            {'\n'}• Always verify recipient addresses before sending
            {'\n'}• Keep your app updated for the latest security features
            {'\n'}• Use strong device security (passcode, biometrics)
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
  header: {
    padding: 20,
    paddingTop: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
    marginHorizontal: 20,
  },
  walletInfo: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  walletLabel: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  walletAddress: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  settingItem: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingContent: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: '#666',
  },
  menuItem: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  dangerMenuItem: {
    marginTop: 10,
  },
  menuItemIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 24,
    textAlign: 'center',
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
    marginBottom: 2,
  },
  dangerText: {
    color: '#DC3545',
  },
  menuItemDescription: {
    fontSize: 14,
    color: '#666',
  },
  menuItemArrow: {
    fontSize: 20,
    color: '#C0C0C0',
    marginLeft: 8,
  },
  securityWarning: {
    backgroundColor: '#E8F5E8',
    borderColor: '#C3E6C3',
    borderWidth: 1,
    marginHorizontal: 20,
    marginBottom: 30,
    borderRadius: 8,
    padding: 15,
  },
  warningTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2E7D32',
    marginBottom: 8,
  },
  warningText: {
    fontSize: 12,
    color: '#2E7D32',
    lineHeight: 18,
  },
});
