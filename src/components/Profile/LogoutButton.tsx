import React, { useContext } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { LogOut } from 'lucide-react-native';
import { AuthContext } from '../../context/AuthContext';
import { useTheme } from '../ThemeProvider';

export default function LogoutButton() {
  const { logout } = useContext(AuthContext);
  const { colors, isDark } = useTheme();

  return (
    <View className="mx-4 my-5">
      <TouchableOpacity
        onPress={logout}
        activeOpacity={0.85}
        className="flex-row items-center justify-center rounded-xl px-4 py-3"
        style={{
          backgroundColor: isDark ? 'rgba(127, 29, 29, 0.2)' : '#fef2f2',
          borderWidth: 1,
          borderColor: isDark ? '#7f1d1d' : '#fecaca',
        }}>
        <LogOut color={isDark ? '#ef4444' : '#dc2626'} />
        <Text className="ml-2 font-semibold" style={{ color: isDark ? '#ef4444' : '#dc2626' }}>
          Log Out
        </Text>
      </TouchableOpacity>
    </View>
  );
}
