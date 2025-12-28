import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { ChevronRight, LucideIcon } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../ThemeProvider';

interface ProfileButtonsProps {
  buttonName: string;
  buttonDescription: string;
  icon: LucideIcon;
  iconBackgroundColor?: string;
  iconColor?: string;
}

export default function ProfileButtons({
  buttonName,
  buttonDescription,
  icon: Icon,
  iconBackgroundColor,
  iconColor,
}: ProfileButtonsProps) {
  const navigation = useNavigation<any>();
  const { isDark, colors } = useTheme();

  const handlePress = (name: string) => {
    if (name === 'Preferences') navigation.navigate('Preferences');
    if (name === 'AI-Interview Assistant') navigation.navigate('AI-Interview Assistant');
    if (name === 'Settings') navigation.navigate('Settings');
  };

  return (
    <Pressable
      onPress={() => handlePress(buttonName)}
      className="mx-4 mb-3 rounded-2xl border border-blue-50 bg-white p-4 dark:border-[#222222] dark:bg-[#111111]"
      style={{
        // Shadow for light mode, flat for dark
        shadowColor: isDark ? 'transparent' : '#000',
        shadowOpacity: isDark ? 0 : 0.05,
        shadowRadius: isDark ? 0 : 8,
        elevation: isDark ? 0 : 3,
      }}>
      <View className="flex-row items-center justify-between">
        <View className="flex-1 flex-row items-center">
          {/* Icon with colored background */}
          <View
            className="h-12 w-12 items-center justify-center rounded-xl bg-gray-100 dark:bg-[#1a1a1a]"
            style={iconBackgroundColor ? { backgroundColor: iconBackgroundColor } : {}}>
            <Icon size={24} color={iconColor || (isDark ? '#a3a3a3' : '#64748b')} />
          </View>

          {/* Text content */}
          <View className="ml-3 flex-1">
            <Text className="text-base font-semibold text-slate-800 dark:text-white">
              {buttonName}
            </Text>
            <Text className="mt-0.5 text-sm text-slate-500 dark:text-neutral-400">
              {buttonDescription}
            </Text>
          </View>
        </View>

        {/* Chevron */}
        <ChevronRight size={20} color={isDark ? '#525252' : '#94a3b8'} />
      </View>
    </Pressable>
  );
}
