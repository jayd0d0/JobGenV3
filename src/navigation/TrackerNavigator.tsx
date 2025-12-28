import React, { useState } from 'react';
import { View, TextInput } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Search } from 'lucide-react-native';

import Saved from '../pages/Saved';
import Applied from '../pages/Applied';
import Interviews from '../pages/Interviews';
import Offers from '../pages/Offers';
import TrackerTopNav from '../components/Tracker/TrackerTopNav';
import ScreenHeader from '../components/ScreenHeader';
import { useTheme } from '../components/ThemeProvider';
import { useAnalytics } from '../data/AnalyticsContext';

const TopTabs = createMaterialTopTabNavigator();

// Create context for search
export const TrackerSearchContext = React.createContext<{
  searchQuery: string;
  setSearchQuery: (query: string) => void;
}>({
  searchQuery: '',
  setSearchQuery: () => {},
});

export default function TrackerNavigator() {
  const { colors, isDark } = useTheme();
  const { saved, applied, interviews, offers } = useAnalytics();
  const [searchQuery, setSearchQuery] = useState('');

  const totalJobs = saved + applied + interviews + offers;

  return (
    <TrackerSearchContext.Provider value={{ searchQuery, setSearchQuery }}>
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {/* Header */}
        <ScreenHeader
          title="Tracker"
          subtitle={`You have ${totalJobs} job${totalJobs !== 1 ? 's' : ''} in your pipeline`}
        />

        {/* Search Bar */}
        <View className="mx-4 mb-3">
          <View
            className="flex-row items-center rounded-xl px-4"
            style={{
              backgroundColor: isDark ? '#111111' : '#ffffff',
              borderWidth: 1,
              borderColor: isDark ? '#222222' : '#eff6ff',
              height: 44,
            }}>
            <Search size={18} color={colors.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search saved jobs..."
              placeholderTextColor={colors.textMuted}
              className="ml-3 flex-1 text-sm"
              style={{ color: colors.textPrimary }}
            />
          </View>
        </View>

        {/* Tabs */}
        <TopTabs.Navigator
          tabBar={(props) => <TrackerTopNav {...props} />}
          screenOptions={{
            tabBarIndicatorStyle: { backgroundColor: 'transparent' },
          }}>
          <TopTabs.Screen name="Saved" component={Saved} />
          <TopTabs.Screen name="Applied" component={Applied} />
          <TopTabs.Screen name="Interviews" component={Interviews} />
          <TopTabs.Screen name="Offers" component={Offers} />
        </TopTabs.Navigator>
      </View>
    </TrackerSearchContext.Provider>
  );
}
