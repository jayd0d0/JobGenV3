import React from 'react';
import { View, Text, Pressable, LayoutAnimation, Platform, UIManager } from 'react-native';
import { useTheme } from '../ThemeProvider';

// Enable LayoutAnimation on Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface MultiSwitchProps {
  value: string;
  onChange: (newValue: string) => void;
  options: string[];
}

const MultiSwitch = ({ value, onChange, options }: MultiSwitchProps) => {
  const { isDark, colors } = useTheme();

  const handlePress = (option: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onChange(option);
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: isDark ? colors.surfaceSecondary : '#DDD',
        borderRadius: 20,
        padding: 4,
        width: '70%',
      }}>
      {options.map((option) => {
        const selected = option === value;

        return (
          <Pressable
            key={option}
            onPress={() => handlePress(option)}
            style={{
              flex: selected ? 1.2 : 1,
              paddingVertical: 8,
              backgroundColor: selected ? colors.primary : 'transparent',
              borderRadius: 16,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text
              style={{
                color: selected ? 'white' : colors.textSecondary,
                fontWeight: selected ? '600' : '500',
                transform: [{ scale: selected ? 1.1 : 1 }],
              }}>
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default MultiSwitch;
