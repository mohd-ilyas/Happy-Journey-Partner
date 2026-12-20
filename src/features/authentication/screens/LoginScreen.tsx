import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

interface LoginScreenProps {
  onLoginSuccess?: () => void;
}

const BLACK = '#000000';
const WHITE = '#FFFFFF';
const PAGE_BACKGROUND = '#FFFFFF';
const BORDER = '#000000';
const MUTED = '#777777';

const EyeIcon: React.FC<{ visible: boolean; color: string }> = ({
  visible,
  color,
}) => (
  <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
    <Path
      d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx={12} cy={12} r={2.8} stroke={color} strokeWidth={1.8} />
    {!visible ? (
      <Path
        d="M4 4l16 16"
        stroke={color}
        strokeWidth={1.8}
        strokeLinecap="round"
      />
    ) : null}
  </Svg>
);

const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const showNotice = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleLoginPress = async () => {
    const trimmedUsername = username.trim();
    if (!trimmedUsername || !password) {
      showNotice('Error', 'Please enter both username and password');
      return;
    }

    // Demo bypass credentials
    if (trimmedUsername.toLowerCase() === 'pranay' && password === '123456') {
      onLoginSuccess?.();
      return;
    }

    setLoading(true);
    try {
      showNotice(
        'Login Failed',
        'Invalid credentials. Use Pranay / 123456 for demo access.',
      );
    } catch (error: any) {
      showNotice('Login Failed', error?.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    showNotice('Forgot Password', 'Connect this to your ForgotPassword screen.');
  };

  const handleSupport = () => {
    showNotice('Customer Support', 'Connect this to your Support / Help screen.');
  };

  const handleTerms = () => {
    showNotice('Terms & Conditions', 'Connect this to your Terms screen.');
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.keyboardArea}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Logo Block */}
          <View style={styles.brandArea}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>Happy</Text>
              <Text style={styles.logoText}>Journey</Text>
              <Text style={styles.logoText}>Partner</Text>
            </View>
            <Text style={styles.tagline}>TRAVEL SERVICE PROVIDER</Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>USERNAME</Text>
              <TextInput
                style={styles.fieldInput}
                value={username}
                onChangeText={setUsername}
                placeholder="Enter username"
                placeholderTextColor={MUTED}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>PASSWORD</Text>
              <View style={styles.passwordBox}>
                <TextInput
                  style={styles.passwordInput}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter password"
                  placeholderTextColor={MUTED}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Pressable
                  style={styles.showButton}
                  onPress={() => setShowPassword((visible) => !visible)}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                >
                  <EyeIcon visible={showPassword} color={BLACK} />
                </Pressable>
              </View>
            </View>

            <Pressable
              style={styles.forgotButton}
              onPress={handleForgotPassword}
              accessibilityRole="button"
              accessibilityLabel="Forgot password"
            >
              <Text style={styles.linkText}>Forgot PWD?</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.loginButton,
                loading && styles.loginButtonDisabled,
                pressed && styles.pressed,
              ]}
              onPress={handleLoginPress}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Login"
            >
              <Text style={styles.loginButtonText}>
                {loading ? 'LOGGING IN...' : 'LOGIN'}
              </Text>
            </Pressable>

            <View style={styles.supportArea}>
              <Text style={styles.needHelpLabel}>Need Help?</Text>
              <Pressable
                style={({ pressed }) => [
                  styles.supportButton,
                  pressed && styles.invertedPressed,
                ]}
                onPress={handleSupport}
                accessibilityRole="button"
                accessibilityLabel="Contact Customer Support"
              >
                <Text style={styles.supportButtonText}>
                  CONTACT CUSTOMER SUPPORT
                </Text>
              </Pressable>

              <View style={styles.helpRow}>
                <Pressable
                  onPress={handleTerms}
                  accessibilityRole="button"
                  accessibilityLabel="Terms and Conditions"
                >
                  <Text style={styles.linkText}>Terms &amp; Conditions</Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {'\u00A9'} All Rights Reserved with EvoRES Technology LLP
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: PAGE_BACKGROUND,
  },
  keyboardArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  brandArea: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 36,
  },
  logoBox: {
    width: 164,
    height: 104,
    borderWidth: 3,
    borderColor: BLACK,
    backgroundColor: BLACK,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  logoText: {
    color: WHITE,
    fontSize: 22,
    lineHeight: 25,
    fontWeight: '800',
    textAlign: 'center',
  },
  tagline: {
    marginTop: 11,
    color: BLACK,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 2.2,
  },
  form: {
    paddingHorizontal: 24,
  },
  fieldGroup: {
    marginBottom: 14,
  },
  fieldLabel: {
    color: BLACK,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: 5,
  },
  fieldInput: {
    height: 40,
    borderWidth: 2,
    borderColor: BORDER,
    backgroundColor: WHITE,
    paddingHorizontal: 12,
    paddingVertical: 0,
    color: BLACK,
    fontSize: 12,
    fontWeight: '600',
  },
  passwordBox: {
    minHeight: 40,
    borderWidth: 2,
    borderColor: BORDER,
    backgroundColor: WHITE,
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    height: 38,
    paddingHorizontal: 12,
    paddingVertical: 0,
    color: BLACK,
    fontSize: 12,
    fontWeight: '600',
  },
  showButton: {
    height: 38,
    width: 42,
    borderLeftWidth: 2,
    borderLeftColor: BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forgotButton: {
    alignSelf: 'flex-start',
    marginTop: -2,
    marginBottom: 20,
    paddingVertical: 2,
  },
  linkText: {
    color: BLACK,
    fontSize: 10,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  loginButton: {
    minHeight: 42,
    backgroundColor: BLACK,
    borderWidth: 2,
    borderColor: BLACK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginButtonDisabled: {
    backgroundColor: '#8A8A8A',
    borderColor: '#8A8A8A',
  },
  loginButtonText: {
    color: WHITE,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  supportArea: {
    alignItems: 'center',
    marginTop: 26,
  },
  needHelpLabel: {
    color: BLACK,
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 7,
  },
  supportButton: {
    width: '100%',
    minHeight: 40,
    borderWidth: 2,
    borderColor: BORDER,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  supportButtonText: {
    color: BLACK,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  helpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  pressed: {
    opacity: 0.7,
  },
  invertedPressed: {
    backgroundColor: '#E5E5E5',
  },
  footer: {
    minHeight: 45,
    marginTop: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  footerText: {
    color: BLACK,
    fontSize: 9,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default LoginScreen;
