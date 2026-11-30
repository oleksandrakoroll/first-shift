import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { colors, MIN_TOUCH, spacing } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

export default function SignInScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError(null);
    setBusy(true);
    try {
      await (mode === 'signin' ? signIn(email, password) : signUp(email, password));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
          <Text style={s.brand} accessibilityRole="header">
            First Shift
          </Text>
          <Text style={s.tagline}>Practise SOC triage before your first day.</Text>

          <View style={s.form}>
            <Text style={s.label} nativeID="emailLabel">
              Email
            </Text>
            <TextInput
              style={s.input}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              placeholder="you@example.com"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Email"
              accessibilityLabelledBy="emailLabel"
            />

            <Text style={s.label} nativeID="passwordLabel">
              Password
            </Text>
            <TextInput
              style={s.input}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              textContentType={mode === 'signin' ? 'password' : 'newPassword'}
              placeholder="At least 8 characters"
              placeholderTextColor={colors.muted}
              accessibilityLabel="Password"
              accessibilityLabelledBy="passwordLabel"
              onSubmitEditing={submit}
              returnKeyType="go"
            />

            {error ? (
              <Text style={s.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
                {error}
              </Text>
            ) : null}

            <Button label={mode === 'signin' ? 'Sign in' : 'Create account'} onPress={submit} loading={busy} />
            <Button
              variant="secondary"
              label={mode === 'signin' ? 'New here? Create an account' : 'Have an account? Sign in'}
              onPress={() => {
                setError(null);
                setMode(mode === 'signin' ? 'signup' : 'signin');
              }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  brand: { color: colors.accent, fontSize: 36, fontWeight: '800' },
  tagline: { color: colors.muted, fontSize: 16, marginBottom: spacing.xl },
  form: { gap: spacing.sm },
  label: { color: colors.text, fontSize: 14, fontWeight: '600', marginTop: spacing.sm },
  input: {
    minHeight: MIN_TOUCH + 4,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    color: colors.text,
    fontSize: 16,
    marginBottom: spacing.sm,
  },
  error: { color: colors.danger, fontSize: 14, marginBottom: spacing.sm },
});
