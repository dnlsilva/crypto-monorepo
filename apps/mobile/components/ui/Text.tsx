/**
 * Themed Text component
 */

import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface TextProps extends RNTextProps {
  variant?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body' | 'caption' | 'label';
  color?: 'primary' | 'secondary' | 'tertiary' | 'inverse' | 'disabled' | 'success' | 'warning' | 'error';
  weight?: 'normal' | 'medium' | 'semibold' | 'bold';
  align?: 'left' | 'center' | 'right';
}

export function Text({ 
  variant = 'body', 
  color = 'primary', 
  weight = 'normal',
  align = 'left',
  style, 
  children, 
  ...props 
}: TextProps) {
  const { theme } = useTheme();
  
  const textStyle = [
    styles.base,
    getVariantStyle(variant, theme),
    getColorStyle(color, theme),
    getWeightStyle(weight, theme),
    { textAlign: align },
    style,
  ];

  return (
    <RNText style={textStyle} {...props}>
      {children}
    </RNText>
  );
}

function getVariantStyle(variant: string, theme: any) {
  switch (variant) {
    case 'h1':
      return {
        fontSize: theme.typography.fontSize['5xl'],
        lineHeight: theme.typography.lineHeight.tight,
        fontWeight: theme.typography.fontWeight.bold,
      };
    case 'h2':
      return {
        fontSize: theme.typography.fontSize['4xl'],
        lineHeight: theme.typography.lineHeight.tight,
        fontWeight: theme.typography.fontWeight.bold,
      };
    case 'h3':
      return {
        fontSize: theme.typography.fontSize['3xl'],
        lineHeight: theme.typography.lineHeight.tight,
        fontWeight: theme.typography.fontWeight.bold,
      };
    case 'h4':
      return {
        fontSize: theme.typography.fontSize['2xl'],
        lineHeight: theme.typography.lineHeight.normal,
        fontWeight: theme.typography.fontWeight.semibold,
      };
    case 'h5':
      return {
        fontSize: theme.typography.fontSize.xl,
        lineHeight: theme.typography.lineHeight.normal,
        fontWeight: theme.typography.fontWeight.semibold,
      };
    case 'h6':
      return {
        fontSize: theme.typography.fontSize.lg,
        lineHeight: theme.typography.lineHeight.normal,
        fontWeight: theme.typography.fontWeight.medium,
      };
    case 'body':
      return {
        fontSize: theme.typography.fontSize.base,
        lineHeight: theme.typography.lineHeight.normal,
        fontWeight: theme.typography.fontWeight.normal,
      };
    case 'caption':
      return {
        fontSize: theme.typography.fontSize.sm,
        lineHeight: theme.typography.lineHeight.normal,
        fontWeight: theme.typography.fontWeight.normal,
      };
    case 'label':
      return {
        fontSize: theme.typography.fontSize.sm,
        lineHeight: theme.typography.lineHeight.normal,
        fontWeight: theme.typography.fontWeight.medium,
      };
    default:
      return {};
  }
}

function getColorStyle(color: string, theme: any) {
  switch (color) {
    case 'primary':
      return { color: theme.colors.text.primary };
    case 'secondary':
      return { color: theme.colors.text.secondary };
    case 'tertiary':
      return { color: theme.colors.text.tertiary };
    case 'inverse':
      return { color: theme.colors.text.inverse };
    case 'disabled':
      return { color: theme.colors.text.disabled };
    case 'success':
      return { color: theme.colors.success[600] };
    case 'warning':
      return { color: theme.colors.warning[600] };
    case 'error':
      return { color: theme.colors.error[600] };
    default:
      return { color: theme.colors.text.primary };
  }
}

function getWeightStyle(weight: string, theme: any) {
  switch (weight) {
    case 'normal':
      return { fontWeight: theme.typography.fontWeight.normal };
    case 'medium':
      return { fontWeight: theme.typography.fontWeight.medium };
    case 'semibold':
      return { fontWeight: theme.typography.fontWeight.semibold };
    case 'bold':
      return { fontWeight: theme.typography.fontWeight.bold };
    default:
      return { fontWeight: theme.typography.fontWeight.normal };
  }
}

const styles = StyleSheet.create({
  base: {
    fontFamily: 'System',
  },
});
