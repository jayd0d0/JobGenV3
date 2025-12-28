import React from 'react';
import { View, Text, Switch, ScrollView, Pressable } from 'react-native';
import { MoonStar, PersonStanding, BellPlus, Sun, Moon } from 'lucide-react-native';
import { useTheme } from '../components/ThemeProvider';

/** Reusable card row for toggles */
const SettingToggle = ({
  label,
  description,
  value,
  onChange,
  Icon,
  colors,
}: {
  label: string;
  description?: string;
  value: boolean;
  onChange: (val: boolean) => void;
  Icon?: React.ComponentType<any>;
  colors: any;
}) => (
  <View
    className="mb-4 w-full flex-row items-center justify-between rounded-2xl p-4"
    style={{
      backgroundColor: colors.card,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    }}>
    <View className="flex-1 flex-row items-center">
      {Icon && <Icon size={24} color={colors.icon} />}
      <View className="ml-3 flex-1">
        <Text className="text-base font-semibold" style={{ color: colors.textPrimary }}>
          {label}
        </Text>
        {description && (
          <Text className="mt-1 text-sm" style={{ color: colors.textSecondary }}>
            {description}
          </Text>
        )}
      </View>
    </View>
    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{ false: colors.surfaceSecondary, true: colors.primary }}
      thumbColor={value ? '#ffffff' : '#f4f3f4'}
    />
  </View>
);

type ThemeOption = 'light' | 'dark';

export default function Settings() {
  const { theme, setTheme, isAccessible, toggleAccessible, colors } = useTheme();
  const [pushNotifications, setPushNotifications] = React.useState(false);

  const themeOptions: { value: ThemeOption; label: string; icon: React.ComponentType<any> }[] = [
    { value: 'light', label: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark', icon: Moon },
  ];

  return (
    <ScrollView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16 }}
      keyboardShouldPersistTaps="handled">
      {/* Theme Selection */}
      <View
        className="mb-4 w-full rounded-2xl p-4"
        style={{
          backgroundColor: colors.card,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}>
        <View className="mb-3 flex-row items-center">
          <MoonStar size={24} color={colors.icon} />
          <View className="ml-3">
            <Text className="text-base font-semibold" style={{ color: colors.textPrimary }}>
              Appearance
            </Text>
            <Text className="mt-1 text-sm" style={{ color: colors.textSecondary }}>
              Choose your preferred theme
            </Text>
          </View>
        </View>

        <View className="mt-2 flex-row gap-3">
          {themeOptions.map((option) => {
            const isSelected = theme === option.value;
            const IconComponent = option.icon;

            return (
              <Pressable
                key={option.value}
                onPress={() => setTheme(option.value)}
                className="flex-1 items-center rounded-xl py-4"
                style={{
                  backgroundColor: isSelected ? colors.primary : colors.surfaceSecondary,
                }}>
                <IconComponent size={24} color={isSelected ? '#ffffff' : colors.textSecondary} />
                <Text
                  className="mt-2 text-sm font-semibold"
                  style={{
                    color: isSelected ? '#ffffff' : colors.textSecondary,
                  }}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Accessible Mode */}
      <SettingToggle
        label="Accessible Mode"
        description="High contrast colors and larger fonts"
        value={isAccessible}
        onChange={toggleAccessible}
        Icon={PersonStanding}
        colors={colors}
      />

      {/* Push Notifications */}
      <SettingToggle
        label="Push Notifications"
        description="Enable or disable notifications"
        value={pushNotifications}
        onChange={setPushNotifications}
        Icon={BellPlus}
        colors={colors}
      />
    </ScrollView>
  );
}
