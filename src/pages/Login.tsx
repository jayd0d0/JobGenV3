import React, { useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Platform,
  Linking,
} from 'react-native';
import { useTheme } from '../components/ThemeProvider';
import { GoogleSignin, type SignInResponse } from '@react-native-google-signin/google-signin';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../context/AuthContext';
import {
  AppleButton,
  appleAuth,
  appleAuthAndroid,
} from '@invertase/react-native-apple-authentication';
import { jwtDecode } from 'jwt-decode';
import 'react-native-get-random-values';
import { v4 as uuid } from 'uuid';
import { Mail } from 'lucide-react-native';

const COLORS = {
  darkBackground: '#000000', // Pure black background
  darkSurface: '#1C1C1C', // Lighter gray for inputs/buttons (better contrast)
  darkBorder: '#3A3A3A', // Lighter borders for visibility
  textPrimary: '#FFFFFF',
  textSecondary: '#B0B0B0', // Slightly lighter for better readability
  brandBlue: '#2b6bf5',
};

const Login = () => {
  const [loading, setLoading] = React.useState(false);
  const { setJwt, setAuthProvider } = useContext(AuthContext);
  const { isDark } = useTheme(); // We will use local colors for strict control, but keep isDark check

  // type guard for successful sign-in
  const isSuccessResponse = (
    response: SignInResponse
  ): response is { data: any; type: 'success' } => {
    return 'data' in response && response.type === 'success';
  };

  // Verify with JobGen backend
  const verifyJobGenToken = async (email: string, google_jwt: string) => {
    try {
      const response = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_token_verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          google_jwt,
        }),
      });

      const data = await response.json();

      // Check for 403 Forbidden (user not registered)
      if (data?.response?.status === '403' || data?.error) {
        console.error(
          '[JobGen Verify] User not authorized:',
          data?.error || 'User not found or not registered'
        );
        throw new Error(data?.error || 'User not found or not registered in JobGen database');
      }

      // Check for successful response with JWT token
      const jwtToken = data?.response?.jwt_token || data?.Response?.jwt_token;

      if (response.ok && jwtToken) {
        return jwtToken;
      } else {
        console.error('[JobGen Verify] Unexpected response:', data);
        throw new Error(data?.error || 'JobGen verification failed');
      }
    } catch (error) {
      console.error('[JobGen Verify] Network or server error:', error);
      throw error;
    }
  };

  // handle Google Login
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

      const response = await GoogleSignin.signIn();

      // check if sign-in was successful
      if (!isSuccessResponse(response)) {
        throw new Error('Sign-in was cancelled or failed');
      }

      // extract from nested structure
      const { data } = response;
      const idToken = data.idToken;
      const email = data.user?.email;

      if (!idToken || !email) {
        throw new Error(`Missing ID token or email - idToken: ${!!idToken}, email: ${!!email}`);
      }

      // Now send to JobGen backend
      const jobgenJWT = await verifyJobGenToken(email, idToken);

      // Success, store and navigate
      await AsyncStorage.setItem('jobgen_jwt', jobgenJWT);
      await AsyncStorage.setItem('auth_provider', 'google');
      setJwt(jobgenJWT);
      setAuthProvider('google');
    } catch (err) {
      console.error('[Google] error:', err);
      Alert.alert(
        'Login Failed',
        err instanceof Error ? err.message : 'An error occurred during login'
      );
    } finally {
      setLoading(false);
    }
  };

  // handle Apple (iOS)
  const handleAppleLoginIOS = async () => {
    try {
      setLoading(true);
      // Apple sign in
      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.FULL_NAME, appleAuth.Scope.EMAIL],
      });

      const { user, email, identityToken } = appleAuthRequestResponse;

      if (!identityToken) {
        throw new Error('No identity token returned from Apple.');
      }

      // Decode the JWT (contains email etc.)
      const decoded: any = jwtDecode(identityToken);
      const userEmail = email || decoded?.email;

      if (!userEmail) {
        throw new Error('Apple did not return email. Use saved one or parse from token.');
      }

      // verify with JobGen backend (same as Google)
      const jobgenJWT = await verifyJobGenToken(userEmail, identityToken);

      await AsyncStorage.setItem('jobgen_jwt', jobgenJWT);
      await AsyncStorage.setItem('auth_provider', 'apple');
      setJwt(jobgenJWT);
      setAuthProvider('apple');
    } catch (err) {
      console.error('[Apple iOS] login error:', err);
      Alert.alert('Apple Sign-In Failed', err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // handle Apple (Android)
  const handleAppleLoginAndroid = async () => {
    try {
      setLoading(true);

      // Generate secure, random values for state and nonce
      const rawNonce = uuid();
      const state = uuid();

      // Configure the request
      appleAuthAndroid.configure({
        clientId: 'com.jobgenw14b.appleauth.web',
        redirectUri: 'https://auth.expo.io/@jellik/my-expo-app',
        responseType: appleAuthAndroid.ResponseType.ALL,
        scope: appleAuthAndroid.Scope.ALL,
        nonce: rawNonce,
        state,
      });

      const response = await appleAuthAndroid.signIn();

      if (!response?.id_token) {
        throw new Error('No ID token returned from Apple.');
      }

      // extract email
      const decoded: any = jwtDecode(response.id_token);
      const userEmail = decoded?.email;

      if (!userEmail) {
        throw new Error('Apple did not return email.');
      }

      const jobgenJWT = await verifyJobGenToken(userEmail, response.id_token);

      await AsyncStorage.setItem('jobgen_jwt', jobgenJWT);
      await AsyncStorage.setItem('auth_provider', 'apple');
      setJwt(jobgenJWT);
      setAuthProvider('apple');
    } catch (err) {
      console.error('[Apple Android] login error:', err);
      Alert.alert('Apple Sign-In Failed', err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Unified Apple login handler
  const handleAppleLogin = async () => {
    if (Platform.OS === 'ios') {
      await handleAppleLoginIOS();
    } else if (Platform.OS === 'android') {
      await handleAppleLoginAndroid();
    }
  };

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: isDark ? COLORS.darkBackground : '#FFFFFF' }}
      contentContainerStyle={{ flexGrow: 1 }}>
      <View className="flex-1 items-center justify-center px-6">
        {/* LOGO */}
        <View className="mb-4 mt-16 items-center">
          <Image
            source={
              isDark ? require('../assets/logo-darkmode.png') : require('../assets/logo-good.png')
            }
            style={{ width: 60, height: 60 }}
            resizeMode="contain"
          />
        </View>

        {/* TITLE */}
        <Text
          className="mb-4 text-5xl font-bold"
          style={{ color: isDark ? COLORS.textPrimary : 'black' }}>
          JOBGEN.AI
        </Text>

        {/* SLOGANS */}
        <Text
          className="text-center text-lg"
          style={{ color: isDark ? COLORS.textSecondary : '#4B5563' }}>
          Stop Job Hunting the Old Way
        </Text>
        <Text
          className="mb-6 text-center text-lg"
          style={{ color: isDark ? COLORS.textSecondary : '#4B5563' }}>
          Start with AI —{' '}
          <Text style={{ fontWeight: '600', color: isDark ? COLORS.textPrimary : '#374151' }}>
            Get Hired Fast
          </Text>
        </Text>

        {/* GOOGLE BUTTON */}
        <TouchableOpacity
          onPress={handleGoogleLogin}
          disabled={loading}
          className="mb-3 w-full flex-row items-center justify-center rounded-lg py-3"
          style={{
            backgroundColor: isDark ? COLORS.darkSurface : 'white', // Dark gray in dark mode
            borderWidth: 1,
            borderColor: isDark ? COLORS.darkBorder : '#D1D5DB',
          }}>
          {loading ? (
            <ActivityIndicator color={isDark ? 'white' : 'gray'} />
          ) : (
            <>
              <Image
                source={require('../assets/google_logo.png')}
                className="mr-2 h-5 w-5"
                resizeMode="contain"
              />
              <Text style={{ fontWeight: '500', color: isDark ? COLORS.textPrimary : '#1F2937' }}>
                Continue with Google
              </Text>
            </>
          )}
        </TouchableOpacity>

        {/* Apple login – iOS */}
        {Platform.OS === 'ios' && appleAuth.isSupported && (
          <AppleButton
            buttonStyle={isDark ? AppleButton.Style.WHITE : AppleButton.Style.BLACK}
            buttonType={AppleButton.Type.SIGN_IN}
            style={{
              width: '100%',
              height: 45,
              borderRadius: 8,
              marginBottom: 24,
            }}
            onPress={handleAppleLogin}
          />
        )}

        {/* Apple login – Android */}
        {Platform.OS === 'android' && appleAuthAndroid.isSupported && (
          <TouchableOpacity
            onPress={handleAppleLogin}
            disabled={loading}
            className="mb-6 w-full flex-row items-center justify-center rounded-lg py-3"
            style={{
              backgroundColor: '#000000',
              borderWidth: isDark ? 1 : 0,
              borderColor: '#333333',
            }}>
            <Image
              source={require('../assets/apple_logo.png')}
              className="mr-2 h-5 w-5"
              style={{ tintColor: 'white' }}
            />
            <Text className="font-medium text-white">Sign in with Apple</Text>
          </TouchableOpacity>
        )}

        {/* DIVIDER */}
        <View className="mb-6 w-full flex-row items-center">
          <View
            className="h-[1px] flex-1"
            style={{ backgroundColor: isDark ? COLORS.darkBorder : '#D1D5DB' }}
          />
          <Text className="mx-3" style={{ color: isDark ? '#666' : '#6B7280' }}>
            OR
          </Text>
          <View
            className="h-[1px] flex-1"
            style={{ backgroundColor: isDark ? COLORS.darkBorder : '#D1D5DB' }}
          />
        </View>

        {/* EMAIL INPUT - Fixed Flashlight Effect */}
        <View
          className="mb-5 w-full flex-row items-center rounded-lg px-4 py-2"
          style={{
            backgroundColor: isDark ? COLORS.darkSurface : 'white', // Dark gray surface
            borderWidth: 1,
            borderColor: isDark ? COLORS.darkBorder : '#D1D5DB',
          }}>
          <Mail
            size={18}
            color={isDark ? COLORS.textSecondary : '#6B7280'}
            style={{ marginRight: 8 }}
          />
          <TextInput
            placeholder="your@email.com"
            keyboardType="email-address"
            className="flex-1"
            placeholderTextColor={isDark ? '#666' : '#9CA3AF'}
            style={{
              fontSize: 15,
              color: isDark ? COLORS.textPrimary : '#374151', // White text in dark mode
            }}
          />
        </View>

        {/* MAGIC LINK BUTTON */}
        <TouchableOpacity
          onPress={() => Alert.alert('Magic Link', 'Feature under development 👷‍♂️')}
          className="w-full items-center rounded-lg py-3"
          style={{
            backgroundColor: COLORS.brandBlue, // Kept brand blue, it works well on dark too
            shadowColor: COLORS.brandBlue,
            shadowOpacity: 0.25,
            shadowRadius: 6,
            elevation: 3,
          }}>
          <Text className="font-semibold text-white">Send Magic Link</Text>
        </TouchableOpacity>

        {/* TERMS */}
        <Text className="mt-8 text-center" style={{ color: isDark ? '#666' : '#6B7280' }}>
          By continuing, you agree to JobGen&apos;s{' '}
          <Text
            style={{
              color: COLORS.brandBlue,
              textDecorationLine: 'underline',
              fontWeight: '500',
            }}
            onPress={() => Linking.openURL('https://jobgen.ai/policies?v=tos')}>
            Terms of Use
          </Text>{' '}
          and{' '}
          <Text
            style={{
              color: COLORS.brandBlue,
              textDecorationLine: 'underline',
              fontWeight: '500',
            }}
            onPress={() => Linking.openURL('https://jobgen.ai/policies?v=privacy')}>
            Privacy Policy
          </Text>
        </Text>
      </View>
    </ScrollView>
  );
};

export default Login;
