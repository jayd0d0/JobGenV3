import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Profile from '../pages/Profile';
import Resume from '../pages/ResumeBuilder';
import Settings from '../pages/Settings';
import Notifs from '../pages/Notifications';
import Preferences from '../pages/Preferences';
import CustomHeader from '../components/CustomHeader';
import InterviewGenerator from '../pages/InterviewGenerator';
import ApplyPreview from '../pages/ApplyPreview';
import EditProfile from '../pages/EditProfile';

const Stack = createNativeStackNavigator();

export default function ProfileNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        header: ({ navigation, options }) => (
          <CustomHeader navigation={navigation} title={options.title} />
        ),
      }}>
      <Stack.Screen name="ProfileHome" component={Profile} options={{ headerShown: false }} />
      <Stack.Screen name="Preferences" component={Preferences} options={{ title: 'Preferences' }} />
      <Stack.Screen name="Settings" component={Settings} options={{ title: 'Settings' }} />
      <Stack.Screen
        name="AI-Interview Assistant"
        component={InterviewGenerator}
        options={{ title: 'AI-Interview Assistant' }}
      />
      <Stack.Screen
        name="EditProfile"
        component={EditProfile}
        options={{ title: 'Edit Profile' }}
      />
    </Stack.Navigator>
  );
}
