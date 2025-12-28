import React from 'react';
import { View, Text, Image } from 'react-native';
import { useTheme } from './ThemeProvider';

export default function HomeHeader() {
  const { isDark, colors } = useTheme();

  return (
    <View
      className="flex-row items-center bg-gray-50 px-5 pb-4 pt-2 dark:bg-black"
      style={{ backgroundColor: colors.background }}>
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#2b6bf5] dark:bg-white">
        <Image
          source={
            isDark
              ? require('../assets/logo-darkmode.png')
              : require('../assets/logo-lightmode.png')
          }
          className="h-7 w-7"
          resizeMode="contain"
        />
      </View>

      <Text className="ml-3 text-xl font-bold text-slate-800 dark:text-white">JobGen.AI</Text>
    </View>
  );
}
