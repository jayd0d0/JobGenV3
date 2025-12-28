import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Switch,
  Linking,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { CircleCheckBig } from 'lucide-react-native';

const ResumeBuilder = () => {
  const { jwt } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);

  const [jobUrl, setJobUrl] = useState('');
  const [description, setDescription] = useState('');
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [coverLetter, setCoverLetter] = useState(false);
  const [updatedResume, setUpdatedResume] = useState(false);

  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [coverUrl, setCoverUrl] = useState<string | null>(null);

  const extractJobInfo = (urlString: string) => {
    try {
      const url = new URL(urlString);
      const hostname = url.hostname.toLowerCase();
      let portal = 'other';
      let id = '';

      // LinkedIn (e.g., https://www.linkedin.com/jobs/view/{number}/)
      if (hostname.includes('linkedin')) {
        portal = 'linkedin';
        const match = url.pathname.match(/\/view\/(\d+)/);
        if (match) {
          id = match[1];
        } else {
          id = url.searchParams.get('currentJobId') || '';
        }
      }

      // Seek (e.g., https://www.seek.com.au/job/{number})
      else if (hostname.includes('seek')) {
        portal = 'seek';
        const match = url.pathname.match(/\/job\/(\d+)/);
        if (match) {
          id = match[1];
        } else {
          id = url.searchParams.get('jobId') || '';
        }
      }

      // Indeed (e.g., https://au.indeed.com/viewjob?jk=abc123)
      else if (hostname.includes('indeed')) {
        portal = 'indeed';
        id = url.searchParams.get('jk') || '';
      }

      return { portal, id };
    } catch {
      return { portal: 'other', id: '' };
    }
  };

  const handleGenerate = async () => {
    if (!jwt) {
      Alert.alert('Unauthorized', 'You must be logged in to use this feature.');
      return;
    }

    if (!jobUrl || !description || !company || !jobTitle) {
      Alert.alert('Missing Fields', 'Please fill out all required fields.');
      return;
    }

    const { portal, id } = extractJobInfo(jobUrl);
    if (!id) {
      Alert.alert('Invalid URL', 'Could not detect job ID from URL.');
      return;
    }

    const payload = {
      job_url: jobUrl,
      description,
      cover_letter: coverLetter ? 'yes' : 'no',
      company,
      job_title: jobTitle,
      job_url_id: id,
      job_portal: portal,
      updated_resume: updatedResume ? 'yes' : 'no',
    };

    try {
      setLoading(true);
      const response = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_apply', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data.status === 'success' && data.response?.status === '200') {
        setResumeUrl(data.response.resume);
        setCoverUrl(data.response.cover_letter !== 'none' ? data.response.cover_letter : null);
      } else {
        const msg =
          data.response?.reason ||
          (data.response?.status === '403'
            ? 'Session expired. Please log in again.'
            : 'Failed to generate documents.');
        Alert.alert('Error', msg);
      }
    } catch {
      Alert.alert('Network Error', 'Failed to contact JobGen API.');
    } finally {
      setLoading(false);
    }
  };

  const openPDF = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Error', 'Unable to open PDF.');
    }
  };

  return (
    <ScrollView className="flex-1 bg-gray-100 px-5" contentContainerStyle={{ paddingBottom: 50 }}>
      <View className="rounded-2xl border border-gray-200 bg-white p-5 shadow-md">
        <Text className="mb-4 text-2xl font-semibold text-gray-900">
          AI Resume & Cover Letter Builder
        </Text>

        {/* Job Link */}
        <View className="mb-4">
          <Text className="mb-2 text-sm font-medium text-gray-600">Job Link</Text>
          <TextInput
            className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-gray-900"
            placeholder="https://linkedin.com/jobs/..."
            value={jobUrl}
            onChangeText={setJobUrl}
            autoCapitalize="none"
          />
        </View>

        {/* Description */}
        <View className="mb-4">
          <Text className="mb-2 text-sm font-medium text-gray-600">Job Description</Text>
          <TextInput
            className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-gray-900"
            placeholder="Paste the job description here..."
            multiline
            numberOfLines={5}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Company */}
        <View className="mb-4">
          <Text className="mb-2 text-sm font-medium text-gray-600">Company Name</Text>
          <TextInput
            className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-gray-900"
            placeholder="e.g., Atlassian"
            value={company}
            onChangeText={setCompany}
          />
        </View>

        {/* Job Title */}
        <View className="mb-6">
          <Text className="mb-2 text-sm font-medium text-gray-600">Job Title</Text>
          <TextInput
            className="rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-gray-900"
            placeholder="e.g., Software Engineer"
            value={jobTitle}
            onChangeText={setJobTitle}
          />
        </View>

        {/* Toggles */}
        <View className="space-y-3">
          <View className="flex-row items-center justify-between rounded-xl border border-gray-300 bg-gray-50 px-4 py-3">
            <Text className="font-medium text-gray-800">Generate AI Cover Letter?</Text>
            <Switch
              value={coverLetter}
              onValueChange={setCoverLetter}
              trackColor={{ false: '#767577', true: '#2b6bf5' }}
              thumbColor={coverLetter ? '#f4f3f4' : '#f4f3f4'}
            />
          </View>

          <View className="flex-row items-center justify-between rounded-xl border border-gray-300 bg-gray-50 px-4 py-3">
            <Text className="font-medium text-gray-800">Update Base Resume?</Text>
            <Switch
              value={updatedResume}
              onValueChange={setUpdatedResume}
              trackColor={{ false: '#767577', true: '#2b6bf5' }}
              thumbColor={updatedResume ? '#f4f3f4' : '#f4f3f4'}
            />
          </View>
        </View>

        {/* Generate Button */}
        <TouchableOpacity
          disabled={loading}
          onPress={handleGenerate}
          className={`mt-6 w-full flex-row items-center justify-center rounded-xl bg-[#2b6bf5] py-3 shadow-md`}>
          {loading ? (
            <ActivityIndicator color="black" size="small" />
          ) : (
            <Text className="text-base font-semibold text-white">Generate Documents</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Result */}
      {resumeUrl && (
        <View className="mt-6 rounded-2xl border border-green-300 bg-green-50 p-5 shadow-sm">
          <View className="mb-2 flex-row items-center">
            <CircleCheckBig size={20} color="#16a34a" />
            <Text className="ml-2 font-semibold text-green-800">
              Your AI-tailored resume is ready.
            </Text>
          </View>
          <TouchableOpacity onPress={() => openPDF(resumeUrl)}>
            <Text className="mb-2 text-teal-600 underline">Open Resume PDF</Text>
          </TouchableOpacity>

          {coverUrl && (
            <>
              <View className="mb-2 flex-row items-center">
                <CircleCheckBig size={20} color="#16a34a" />
                <Text className="ml-2 font-semibold text-green-800">
                  Your AI cover letter is ready.
                </Text>
              </View>
              <TouchableOpacity onPress={() => openPDF(coverUrl)}>
                <Text className="text-teal-600 underline">Open Cover Letter PDF</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      )}
    </ScrollView>
  );
};

export default ResumeBuilder;
