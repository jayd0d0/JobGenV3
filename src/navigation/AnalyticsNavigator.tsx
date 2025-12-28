import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Analytics from '../pages/Analytics';
import Report from '@/pages/Report';
import CustomHeader from '../components/CustomHeader';

const Stack = createNativeStackNavigator();

export default function AnalyticsNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        header: ({ navigation, options }) => (
          <CustomHeader navigation={navigation} title={options.title} />
        ),
      }}>
      {/* Root analytics screen (no header) */}
      <Stack.Screen name="Back" component={Analytics} options={{ headerShown: false }} />

      {/* Report screen */}
      <Stack.Screen name="Report" component={Report} options={{ title: 'Report' }} />
    </Stack.Navigator>
  );
}
