import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Dashboard from '../pages/Dashboard';
import ApplyPreview from '../pages/ApplyPreview';
import CustomHeader from '../components/CustomHeader';

export type HomeStackParamList = {
  DashboardHome: undefined;
  ApplyPreview: {
    job: {
      title: string;
      company: string;
      url: string;
    };
  };
};

const Stack = createNativeStackNavigator<HomeStackParamList>();

export default function HomeNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        header: ({ navigation, options }) => (
          <CustomHeader navigation={navigation} title={options.title} />
        ),
      }}>
      <Stack.Screen name="DashboardHome" component={Dashboard} options={{ headerShown: false }} />
      <Stack.Screen
        name="ApplyPreview"
        component={ApplyPreview}
        options={{ title: 'Preview Screen' }}
      />
    </Stack.Navigator>
  );
}
