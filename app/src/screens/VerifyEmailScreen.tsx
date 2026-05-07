import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { FormInput } from '../components/FormInput';
import { Button } from '../components/Button';
import { useAuth } from '../hooks/useAuth';
import { RootStackParamList } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'VerifyEmail'>;
  route: RouteProp<RootStackParamList, 'VerifyEmail'>;
};

export function VerifyEmailScreen({ navigation, route }: Props) {
  const { email } = route.params;
  const [token, setToken] = useState('');
  const [tokenError, setTokenError] = useState('');
  const { verifyEmail, resendVerification } = useAuth();

  async function handleVerify() {
    if (!token.trim()) {
      setTokenError('Please enter the verification token');
      return;
    }
    setTokenError('');
    try {
      await verifyEmail.mutateAsync(token.trim());
      Alert.alert('Verified!', 'Your email has been verified. You can now log in.', [
        { text: 'Login', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (err: unknown) {
      const error = err as { data?: { message?: string }; message?: string };
      Alert.alert('Verification Failed', error?.data?.message ?? error?.message ?? 'Invalid or expired token');
    }
  }

  async function handleResend() {
    try {
      await resendVerification.mutateAsync(email);
      Alert.alert('Sent!', 'A new verification email has been sent to ' + email);
    } catch {
      Alert.alert('Error', 'Failed to resend verification email');
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.icon}>📧</Text>
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.subtitle}>
          We sent a verification link to <Text style={styles.email}>{email}</Text>.{'\n'}
          Enter the token from the link below, or paste it directly.
        </Text>

        <FormInput
          label="Verification Token"
          value={token}
          onChangeText={setToken}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="Paste token from email"
          error={tokenError}
          containerStyle={{ marginTop: 24 }}
        />

        <Button
          title="Verify Email"
          onPress={handleVerify}
          loading={verifyEmail.isPending}
          containerStyle={styles.button}
        />

        <TouchableOpacity onPress={handleResend} disabled={resendVerification.isPending}>
          <Text style={styles.resendText}>
            Didn't receive it?{' '}
            <Text style={styles.resendLink}>
              {resendVerification.isPending ? 'Sending...' : 'Resend email'}
            </Text>
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('Login')}
          style={styles.backButton}
        >
          <Text style={styles.backText}>← Back to login</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f9fafb' },
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  icon: { fontSize: 48, textAlign: 'center', marginBottom: 16 },
  title: { fontSize: 26, fontWeight: '700', color: '#111827', textAlign: 'center', marginBottom: 12 },
  subtitle: { fontSize: 15, color: '#6b7280', textAlign: 'center', lineHeight: 22 },
  email: { color: '#6366f1', fontWeight: '600' },
  button: { marginTop: 8, marginBottom: 20 },
  resendText: { textAlign: 'center', fontSize: 14, color: '#6b7280' },
  resendLink: { color: '#6366f1', fontWeight: '600' },
  backButton: { marginTop: 24 },
  backText: { textAlign: 'center', color: '#6b7280', fontSize: 14 },
});
