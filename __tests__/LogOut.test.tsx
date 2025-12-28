import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react-native';
import LogoutButton from '../src/components/Profile/LogoutButton';
import { AuthContext, AuthContextType } from '../src/context/AuthContext';

jest.mock('@react-native-google-signin/google-signin', () => ({
  GoogleSignin: {
    signOut: jest.fn(() => Promise.resolve()),
  },
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  multiRemove: jest.fn(() => Promise.resolve()),
}));

describe('LogoutButton', () => {
  it('calls logout when pressed', async () => {
    const mockLogout = jest.fn(async () => {});

    const mockContext: AuthContextType = {
      jwt: 'mock-jwt',
      setJwt: jest.fn(),
      loading: false,
      authProvider: 'google',
      setAuthProvider: jest.fn(),
      logout: mockLogout,
    };

    render(
      <AuthContext.Provider value={mockContext}>
        <LogoutButton />
      </AuthContext.Provider>
    );

    fireEvent.press(screen.getByText('Log Out'));
    expect(mockLogout).toHaveBeenCalled();
  });
});
