import React, { useCallback, createContext, useState, useEffect, useContext } from 'react';
import { Alert } from 'react-native';
import { AuthContext } from './AuthContext';

type ProfileData = any;

type ProfileContextType = {
  profileData: ProfileData | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
};

export const ProfileContext = createContext<ProfileContextType>({
  profileData: null,
  loading: true,
  refreshProfile: async () => {},
});

export const ProfileProvider = ({ children }: { children: React.ReactNode }) => {
  const { jwt, loading: authLoading } = useContext(AuthContext);
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const parseSafely = (data: any) => {
    try {
      return typeof data === 'string' ? JSON.parse(data) : data;
    } catch {
      return {};
    }
  };

  const fetchProfile = useCallback(async () => {
    if (!jwt) return;
    try {
      setLoading(true);
      const res = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_faq', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify({}),
      });

      const json = await res.json();
      if (json.status !== 'success') throw new Error('Failed to fetch profile');

      const response = json.response;
      const parsed = {
        personal_info: parseSafely(response.personal_info),
        work_preferences: parseSafely(response.work_preferences),
        skills: parseSafely(response.skills) || [],
        education: parseSafely(response.education) || [],
        experience: parseSafely(response.experience) || [],
      };

      setProfileData(parsed);
    } catch (error) {
      console.error('Error fetching profile:', error);
      Alert.alert('Error', 'Unable to load your master profile.');
    } finally {
      setLoading(false);
    }
  }, [jwt]);

  // Automatically fetch profile when JWT becomes available
  useEffect(() => {
    if (!authLoading && jwt) {
      fetchProfile();
    }
  }, [jwt, authLoading, fetchProfile]);

  return (
    <ProfileContext.Provider value={{ profileData, loading, refreshProfile: fetchProfile }}>
      {children}
    </ProfileContext.Provider>
  );
};
