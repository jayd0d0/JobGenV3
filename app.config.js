import { configDotenv } from 'dotenv';

configDotenv();
export default {
  expo: {
    name: 'JobGenAI',
    slug: 'my-expo-app',
    version: '1.0.0',
    web: {
      favicon: './src/assets/favicon.png',
    },
    experiments: {
      tsconfigPaths: true,
    },
    plugins: [
      [
        '@react-native-google-signin/google-signin',
        {
          iosUrlScheme: process.env.IOS_GOOGLE_URL_SCHEME,
        },
      ],
    ],
    orientation: 'portrait',
    icon: './src/assets/logo-lightmode.png',
    userInterfaceStyle: 'automatic',
    splash: {
      image: './src/assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    assetBundlePatterns: ['*/'],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.jobgenw14b.expoapp',
      usesAppleSignIn: true,
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './src/assets/adaptive-icon.png',
        backgroundColor: '#ffffff',
      },
      package: 'com.jobgenw14b.myexpoapp',
    },
    extra: {
      eas: {
        projectId: '944ecde5-9c2f-4810-9385-24e792118226',
      },
    },
  },
};
