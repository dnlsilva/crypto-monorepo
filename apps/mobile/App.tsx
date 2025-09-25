/**
 * Main App Component for Crypto Monorepo Mobile/Web App
 * 
 * This is the entry point for the unified mobile and web application.
 * It supports both React Native (mobile) and react-native-web (web browser).
 * Now using Expo Router for file-based routing.
 */

import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Slot } from 'expo-router';

export default function App() {
  return (
    <>
      <Slot />
      <StatusBar style="auto" />
    </>
  );
}
