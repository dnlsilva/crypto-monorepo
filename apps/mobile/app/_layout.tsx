import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { WalletProvider, useWallet } from '../contexts/WalletContext';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useEffect, useState } from 'react';

export const unstable_settings = {
  anchor: '(tabs)',
};

function SplashScreen() {
  const { theme } = useTheme();
  
  return (
    <View style={[styles.splashContainer, { backgroundColor: theme.colors.background.primary }]}>
      <Text style={[styles.splashTitle, { color: theme.colors.primary[500] }]}>Crypto Wallet</Text>
      <ActivityIndicator size="large" color={theme.colors.primary[500]} style={styles.loader} />
    </View>
  );
}

function RootLayoutContent() {
  const { state } = useWallet();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <>
      <Stack>
        {!state.isInitialized ? (
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        ) : (
          <>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen 
              name="qr-scanner" 
              options={{ 
                presentation: 'modal',
                title: 'QR Scanner'
              }} 
            />
          </>
        )}
      </Stack>
      <StatusBar style="auto" />
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <WalletProvider>
        <RootLayoutContent />
      </WalletProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  loader: {
    marginTop: 20,
  },
});
