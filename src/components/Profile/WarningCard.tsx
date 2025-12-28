// components/profile/WarningCard.tsx
import React from 'react';
import { View, Text } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';

interface WarningCardProps {
  message: string;
  isDark: boolean;
}

export default function WarningCard({ message, isDark }: WarningCardProps) {
  return (
    <View
      className="mb-2 rounded-lg border-l-4 p-3"
      style={{
        borderLeftColor: isDark ? '#fbbf24' : '#facc15',
        backgroundColor: isDark ? 'rgba(120, 53, 15, 0.5)' : '#fefce8',
      }}>
      <View className="flex-row items-start">
        <AlertTriangle size={16} color={isDark ? '#fbbf24' : '#d97706'} style={{ marginTop: 2 }} />
        <View className="ml-2 flex-1">
          <Text className="text-sm font-medium" style={{ color: isDark ? '#fef3c7' : '#92400e' }}>
            {message}
          </Text>
          <Text className="mt-1 text-xs" style={{ color: isDark ? '#fcd34d' : '#a16207' }}>
            Update your Master Profile to improve matches
          </Text>
        </View>
      </View>
    </View>
  );
}
