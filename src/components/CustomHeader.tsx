import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useTheme } from './ThemeProvider';

type CustomHeaderProps = {
  navigation: any;
  title?: string;
};

export default function CustomHeader({ navigation, title }: CustomHeaderProps) {
  const { isDark, colors } = useTheme();

  return (
    <View
      style={{
        height: 60,
        paddingHorizontal: 16,
        flexDirection: 'row',
        alignItems: 'center',

        // Match screen background
        backgroundColor: colors.background,

        // Optional subtle divider
        borderBottomWidth: isDark ? 0 : 1,
        borderBottomColor: isDark ? 'transparent' : colors.separator,
      }}>
      {navigation.canGoBack() && (
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ marginRight: 16 }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
      )}

      <Text
        style={{
          fontSize: 20,
          fontWeight: '600',
          color: colors.textPrimary,
        }}>
        {title}
      </Text>
    </View>
  );
}
