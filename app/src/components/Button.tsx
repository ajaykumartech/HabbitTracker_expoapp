import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TouchableOpacityProps,
} from 'react-native';

interface Props extends TouchableOpacityProps {
  title: string;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  containerStyle?: ViewStyle;
}

const variantStyles = {
  primary: { bg: '#6366f1', text: '#fff' },
  secondary: { bg: '#f3f4f6', text: '#374151' },
  danger: { bg: '#ef4444', text: '#fff' },
};

export function Button({
  title,
  loading,
  variant = 'primary',
  containerStyle,
  disabled,
  ...props
}: Props) {
  const { bg, text } = variantStyles[variant];
  return (
    <TouchableOpacity
      style={[
        styles.base,
        { backgroundColor: bg },
        (disabled || loading) && styles.disabled,
        containerStyle,
      ]}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={text} size="small" />
      ) : (
        <Text style={[styles.text, { color: text }]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  text: { fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.6 },
});
