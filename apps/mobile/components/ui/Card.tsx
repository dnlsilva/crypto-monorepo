/**
 * Themed Card component
 */

import React from 'react';
import { View, ViewProps, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface CardProps extends ViewProps {
  variant?: 'default' | 'elevated' | 'outlined';
  padding?: 'sm' | 'md' | 'lg';
}

export function Card({ 
  variant = 'default', 
  padding = 'md',
  style, 
  children, 
  ...props 
}: CardProps) {
  const { theme } = useTheme();
  
  const cardStyle = [
    styles.base,
    getVariantStyle(variant, theme),
    getPaddingStyle(padding, theme),
    style,
  ];

  return (
    <View style={cardStyle} {...props}>
      {children}
    </View>
  );
}

function getVariantStyle(variant: string, theme: any) {
  switch (variant) {
    case 'default':
      return {
        backgroundColor: theme.colors.background.primary,
        ...theme.shadows.sm,
      };
    case 'elevated':
      return {
        backgroundColor: theme.colors.background.primary,
        ...theme.shadows.md,
      };
    case 'outlined':
      return {
        backgroundColor: theme.colors.background.primary,
        borderWidth: 1,
        borderColor: theme.colors.border.primary,
      };
    default:
      return {
        backgroundColor: theme.colors.background.primary,
        ...theme.shadows.sm,
      };
  }
}

function getPaddingStyle(padding: string, theme: any) {
  switch (padding) {
    case 'sm':
      return { padding: theme.spacing[4] }; // 16px
    case 'md':
      return { padding: theme.spacing[5] }; // 20px
    case 'lg':
      return { padding: theme.spacing[6] }; // 24px
    default:
      return { padding: theme.spacing[5] }; // 20px
  }
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 16,
  },
});
