import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppButton,
  AppCard,
  AppInput,
  ErrorMessage,
  LoadingIndicator,
} from '../../components/common';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen({
  onLogin,
  isLoading = false,
  errorMessage,
  authUnavailable = true,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  function validate() {
    const nextErrors = {};
    const identity = usernameOrEmail.trim();

    if (!identity) {
      nextErrors.usernameOrEmail = 'Enter your username or email.';
    } else if (identity.includes('@') && !EMAIL_PATTERN.test(identity)) {
      nextErrors.usernameOrEmail = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Enter your password.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleLogin() {
    if (authUnavailable || !onLogin || !validate()) {
      return;
    }

    onLogin({
      usernameOrEmail: usernameOrEmail.trim(),
      password,
    });
  }

  const unavailableMessage =
    'Authentication is not implemented by the existing backend. No login request was sent.';

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
            <View style={styles.logo}>
              <Text style={styles.logoText}>L</Text>
            </View>
            <Text style={styles.title}>Laundry Management</Text>
            <Text style={styles.subtitle}>
              Employee sign in
            </Text>
          </View>

          <AppCard style={styles.card}>
            {authUnavailable ? (
              <ErrorMessage
                message={unavailableMessage}
                title="Authentication unavailable"
              />
            ) : errorMessage ? (
              <ErrorMessage
                message={errorMessage}
                title="Unable to sign in"
              />
            ) : null}

            <AppInput
              autoCapitalize="none"
              autoComplete="username"
              autoCorrect={false}
              containerStyle={styles.field}
              editable={!isLoading && !authUnavailable}
              error={errors.usernameOrEmail}
              label="Username or email"
              onChangeText={(value) => {
                setUsernameOrEmail(value);
                if (errors.usernameOrEmail) {
                  setErrors((current) => ({
                    ...current,
                    usernameOrEmail: undefined,
                  }));
                }
              }}
              placeholder="Enter username or email"
              required
              textContentType="username"
              value={usernameOrEmail}
            />

            <AppInput
              autoCapitalize="none"
              autoComplete="password"
              autoCorrect={false}
              containerStyle={styles.field}
              editable={!isLoading && !authUnavailable}
              error={errors.password}
              label="Password"
              onChangeText={(value) => {
                setPassword(value);
                if (errors.password) {
                  setErrors((current) => ({
                    ...current,
                    password: undefined,
                  }));
                }
              }}
              placeholder="Enter password"
              required
              right={
                <Pressable
                  accessibilityLabel={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  accessibilityRole="button"
                  hitSlop={8}
                  onPress={() => setShowPassword((current) => !current)}
                >
                  <Text style={styles.passwordAction}>
                    {showPassword ? 'Hide' : 'Show'}
                  </Text>
                </Pressable>
              }
              secureTextEntry={!showPassword}
              textContentType="password"
              value={password}
            />

            {isLoading ? (
              <LoadingIndicator message="Signing in..." style={styles.loading} />
            ) : null}

            <AppButton
              disabled={authUnavailable || isLoading}
              loading={isLoading}
              onPress={handleLogin}
              style={styles.loginButton}
              title="Login"
            />
          </AppCard>

          <Text style={styles.securityNote}>
            Passwords are entered only in this screen and are not stored by the
            frontend.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  logoText: {
    ...typography.h1,
    color: colors.white,
  },
  title: {
    ...typography.h1,
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  card: {
    width: '100%',
  },
  field: {
    marginTop: spacing.lg,
  },
  passwordAction: {
    ...typography.label,
    color: colors.primary,
  },
  loading: {
    paddingBottom: spacing.sm,
    paddingTop: spacing.lg,
  },
  loginButton: {
    marginTop: spacing.xl,
  },
  securityNote: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
});
