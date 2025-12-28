import React, { useEffect, useState, useContext } from 'react';
import { View, Text, ActivityIndicator, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthContext } from '../context/AuthContext';
import { applyJobToJobgen } from '../lib/jobgen';
import { CircleCheckBig, ExternalLink } from 'lucide-react-native';
import { HomeStackParamList } from '../navigation/HomeNavigator';

type Props = NativeStackScreenProps<HomeStackParamList, 'ApplyPreview'>;

export default function ApplyPreview({ route }: Props) {
  const { job } = route.params;
  const { jwt } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [resume, setResume] = useState('');
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    let isActive = true;

    const loadData = async () => {
      if (!jwt) {
        console.log('No JWT token available');
        if (isActive) setLoading(false);
        return;
      }

      setLoading(true);
      setResume('');
      setCoverLetter('');

      try {
        const res = await applyJobToJobgen(job, jwt);
        if (res && isActive) {
          setResume(res.resume);
          setCoverLetter(res.cover_letter);
        }
      } catch (e) {
        console.log('Error generating application:', e);
      } finally {
        if (isActive) setLoading(false);
      }
    };

    loadData();

    return () => {
      isActive = false;
    };
  }, [job, jwt]);

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-gray-50">
        <ActivityIndicator size="large" color="#2b6bf5" />
        <Text className="mt-4 text-gray-500">Generating your application…</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-100 px-5" contentContainerStyle={{ paddingBottom: 50 }}>
      {/* Top Card */}
      <View className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-md">
        <Text className="text-2xl font-semibold text-gray-900">{job.title}</Text>
        <Text className="mt-1 text-gray-600">{job.company}</Text>
      </View>

      {/* Generated Docs Card */}
      <View className="mt-6 rounded-2xl border border-green-300 bg-green-50 p-5 shadow-sm">
        {/* Resume Ready */}
        <View className="mb-4 flex-row items-center">
          <CircleCheckBig size={22} color="#16a34a" />
          <Text className="ml-2 font-semibold text-green-800">
            Your AI-tailored resume is ready
          </Text>
        </View>
        <TouchableOpacity onPress={() => Linking.openURL(resume)}>
          <Text className="mb-4 text-blue-700 underline">Open Resume PDF</Text>
        </TouchableOpacity>

        {/* Cover Letter Ready */}
        <View className="mb-4 flex-row items-center">
          <CircleCheckBig size={22} color="#16a34a" />
          <Text className="ml-2 font-semibold text-green-800">Your AI cover letter is ready</Text>
        </View>
        <TouchableOpacity onPress={() => Linking.openURL(coverLetter)}>
          <Text className="text-blue-700 underline">Open Cover Letter PDF</Text>
        </TouchableOpacity>
      </View>

      {/* Apply Button Card */}
      <TouchableOpacity
        onPress={() => Linking.openURL(job.url)}
        className="mt-6 flex-row items-center justify-center rounded-xl bg-[#2b6bf5] py-4 shadow-md">
        <Text className="mr-2 text-base font-semibold text-white">Apply on Job Page</Text>
        <ExternalLink size={18} color="white" />
      </TouchableOpacity>
    </ScrollView>
  );
}
