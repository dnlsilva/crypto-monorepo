/**
 * Themed Button component
 */

import React from 'react';
import { TouchableOpacity, TouchableOpacityProps, StyleSheet, ActivityIndicator } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../../contexts/ThemeContext';

interface ButtonProps extends TouchableOpacityProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children: React.ReactNode;
}

export function Button({ 
  variant = 'primary', 
  size = 'md',
  loading = false,
  disabled,
  style, 
  children, 
  ...props 
}: ButtonProps) {
  const { theme } = useTheme();
  
  const buttonStyle = [
    styles.base,
    getVariantStyle(variant, theme),
    getSizeStyle(size, theme),
    disabled && styles.disabled,
    style,
  ];

  const textColor = getTextColor(variant, disabled, theme);

  return (
    <TouchableOpacity 
      style={buttonStyle} 
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <ActivityIndicator 
          size="small" 
          color={textColor} 
        />
      ) : (
        <Text 
          color={textColor} 
          weight="semibold"
          style={getTextStyle(size)}
        >
          {children}
        </Text>
      )}
    </TouchableOpacity>
  );
}

function getVariantStyle(variant: string, theme: any) {
  switch (variant) {
    case 'primary':
      return {
        backgroundColor: theme.colors.primary[500],
        borderWidth: 0,
      };
    case 'secondary':
      return {
        backgroundColor: theme.colors.secondary[500],
        borderWidth: 0,
      };
    case 'outline':
      return {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: theme.colors.primary[500],
      };
    case 'ghost':
      return {
        backgroundColor: 'transparent',
        borderWidth: 0,
      };
    case 'danger':
      return {
        backgroundColor: theme.colors.error[500],
        borderWidth: 0,
      };
    default:
      return {
        backgroundColor: theme.colors.primary[500],
        borderWidth: 0,
      };
  }
}

function getSizeStyle(size: string, theme: any) {
  switch (size) {
    case 'sm':
      return {
        height: theme.layout.button.height.sm,
        paddingHorizontal: theme.layout.button.paddingHorizontal.sm,
        borderRadius: theme.borderRadius.md,
      };
    case 'md':
      return {
        height: theme.layout.button.height.md,
        paddingHorizontal: theme.layout.button.paddingHorizontal.md,
        borderRadius: theme.borderRadius.lg,
      };
    case 'lg':
      return {
        height: theme.layout.button.height.lg,
        paddingHorizontal: theme.layout.button.paddingHorizontal.lg,
        borderRadius: theme.borderRadius.xl,
      };
    default:
      return {
        height: theme.layout.button.height.md,
        paddingHorizontal: theme.layout.button.paddingHorizontal.md,
        borderRadius: theme.borderRadius.lg,
      };
  }
}

function getTextColor(variant: string, disabled: boolean, theme: any) {
  if (disabled) return 'disabled';
  
  switch (variant) {
    case 'primary':
    case 'secondary':
    case 'danger':
      return 'inverse';
    case 'outline':
    case 'ghost':
      return 'primary';
    default:
      return 'inverse';
  }
}

function getTextStyle(size: string) {
  switch (size) {
    case 'sm':
      return { fontSize: 14 };
    case 'md':
      return { fontSize: 16 };
    case 'lg':
      return { fontSize: 18 };
    default:
      return { fontSize: 16 };
  }
}

const styles = StyleSheet.create({
  base: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  disabled: {
    opacity: 0.5,
  },
});
