import React, { useContext } from 'react';
import { View, ScrollView, ActivityIndicator, Alert, Text, Linking } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ProfileContext } from '../context/ProfileContext';
import { useTheme } from '../components/ThemeProvider';
import ScreenHeader from '../components/ScreenHeader';
import LogoutButton from '../components/Profile/LogoutButton';
import ProfileSummary from '../components/Profile/ProfileSummaryCard';
import SectionHeader from '../components/Profile/SectionHeader';
import MenuItem from '../components/Profile/MenuItem';
import ThemeToggleItem from '../components/Profile/ThemeToggleItem';
import UpgradeCard from '../components/Profile/UpgradeCard';
import {
  User,
  Bell,
  Sparkles,
  CreditCard,
  HelpCircle,
  FileText,
  Trash2,
  Shield,
  Settings2,
} from 'lucide-react-native';

export default function Profile() {
  const { profileData, loading } = useContext(ProfileContext);
  const { colors } = useTheme();
  const navigation = useNavigation<any>();

  const user = profileData?.personal_info;
  const jobTitle = profileData?.work_preferences?.job_title;

  // --- Calculation Logic ---
  const calculateCompletion = () => {
    if (!profileData) return 0;
    let score = 0;
    if (profileData.personal_info?.first_name) score += 20;
    if (profileData.work_preferences?.job_title) score += 20;
    if (profileData.skills?.some((s: any) => s.name)) score += 20;
    if (profileData.education?.length) score += 20;
    if (profileData.experience?.length) score += 20;
    return score;
  };

  const completion = calculateCompletion();
  const isProfileComplete = completion === 100;

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure? This action cannot be undone and you will lose all data.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => console.log('Account Deleted') },
      ]
    );
  };

  const openExternal = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Unable to open link.');
      }
    } catch (e) {
      Alert.alert('Error', 'Something went wrong opening the link.');
    }
  };

  if (loading) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="mt-4" style={{ color: colors.textSecondary }}>
          Loading Profile...
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: colors.background }}>
      <ScreenHeader title="Profile" />

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 16 }}
        showsVerticalScrollIndicator={false}>
        {/* Profile Summary */}
        <ProfileSummary
          user={user}
          jobTitle={jobTitle}
          completion={completion}
          isProfileComplete={isProfileComplete}
        />

        {/* --- 1. Monetization (Vibrant) --- */}
        <UpgradeCard onPress={() => console.log('Upgrade')} />

        {/* --- 2. Account Management --- */}
        <SectionHeader title="Account">
          <MenuItem
            icon={User}
            title="Personal Information"
            subtitle="Name, Title, Location"
            badge={!isProfileComplete ? 'Action Needed' : undefined}
            onPress={() => navigation.navigate('EditProfile')}
            isFirst
          />
          <MenuItem
            icon={Settings2}
            title="Work Preferences"
            subtitle="Roles, Salary, Remote"
            onPress={() => navigation.navigate('Preferences')}
          />
          <MenuItem
            icon={Bell}
            title="Notification Preferences"
            subtitle="Job alerts, Application updates"
            onPress={() => console.log('Notifications')}
            isLast
          />
        </SectionHeader>

        {/* --- 3. Appearance --- */}
        <SectionHeader title="Appearance">
          <ThemeToggleItem isFirst isLast />
        </SectionHeader>

        {/* --- 4. Tools --- */}
        <SectionHeader title="Tools">
          <MenuItem
            icon={CreditCard}
            title="Manage Subscription"
            subtitle="Billing, Plan details"
            onPress={() => console.log('Sub')}
            isFirst
          />
          <MenuItem
            icon={Sparkles}
            title="AI Interview Assistant"
            subtitle="Practice your pitch"
            onPress={() => navigation.navigate('AI-Interview Assistant')}
            isLast
          />
        </SectionHeader>

        {/* --- 5. Support & Legal --- */}
        <SectionHeader title="Support & Privacy">
          <MenuItem
            icon={HelpCircle}
            title="Help & Support"
            subtitle="FAQs, Contact Support"
            onPress={() => openExternal('https://jobgen.ai/support')}
            isFirst
          />
          <MenuItem
            icon={FileText}
            title="Privacy Policy"
            onPress={() => openExternal('https://jobgen.ai/policies?v=privacy')}
          />
          <MenuItem
            icon={Shield}
            title="Terms of Service"
            onPress={() => openExternal('https://jobgen.ai/policies?v=tos')}
          />
          <MenuItem
            icon={Trash2}
            title="Delete Account"
            subtitle="Permanently remove your data"
            isDestructive
            showChevron={false}
            onPress={handleDeleteAccount}
            isLast
          />
        </SectionHeader>

        {/* --- Logout --- */}
        <LogoutButton />
        <Text className="mt-4 text-center text-xs" style={{ color: colors.textMuted }}>
          Version 1.0.4 (Build 22)
        </Text>
      </ScrollView>
    </View>
  );
}
