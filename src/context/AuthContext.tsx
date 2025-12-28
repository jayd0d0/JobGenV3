import React, { useEffect, useState, createContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

type AuthProviderType = 'google' | 'apple' | null;

export type AuthContextType = {
  jwt: string | null;
  setJwt: (token: string | null) => void;
  logout: () => Promise<void>;
  loading: boolean;
  authProvider: AuthProviderType;
  setAuthProvider: (provider: AuthProviderType) => void;
};

export const AuthContext = createContext<AuthContextType>({
  jwt: null,
  setJwt: () => {},
  logout: async () => {},
  loading: true,
  authProvider: null,
  setAuthProvider: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [jwt, setJwt] = useState<string | null>(null);
  const [authProvider, setAuthProvider] = useState<AuthProviderType>(null);
  const [loading, setLoading] = useState(true);

  // Auto-login by reading JWT + provider from AsyncStorage
  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('jobgen_jwt');
        const storedProvider = (await AsyncStorage.getItem('auth_provider')) as AuthProviderType;
        if (storedToken) setJwt(storedToken);
        if (storedProvider) setAuthProvider(storedProvider);
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  // Logout handling (Google + later Apple)
  const logout = async () => {
    try {
      // clear stored tokens
      await AsyncStorage.multiRemove(['jobgen_jwt', 'auth_provider']);

      // provider-specific sign-outs
      if (authProvider === 'google') {
        await GoogleSignin.signOut();
      }

      if (authProvider === 'apple') {
        // Apple has no official logout, just clear stored data
        console.log('Apple logout: cleared locally');
      }

      setJwt(null);
      setAuthProvider(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <AuthContext.Provider value={{ jwt, setJwt, logout, loading, authProvider, setAuthProvider }}>
      {children}
    </AuthContext.Provider>
  );
};
