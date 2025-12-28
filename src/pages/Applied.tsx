// pages/Applied.tsx
import React, { useState, useContext } from 'react';
import { View, Text, FlatList, Pressable, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAnalytics } from '../data/AnalyticsContext';
import { useTheme } from '../components/ThemeProvider';
import { TrackerSearchContext } from '../navigation/TrackerNavigator';
import JobCard from '../components/Dashboard/JobCard';
import TrackerJobCard from '../components/Tracker/TrackerJobCard';
import DraggableJobCard from '../components/Analytics/DraggableJobCard';
import DateTimePickerModal from '../components/Tracker/DateTimePickerModal';
import type { Job } from '../data/JobTypes';
import { X, Bookmark } from 'lucide-react-native';

export default function Applied() {
  const {
    applied,
    appliedJobs,
    removeAppliedJob,
    decrementApplied,
    addInterviewJob,
    incrementInterviews,
    addSavedJob,
    incrementSaved,
  } = useAnalytics();
  const { isDark, colors } = useTheme();
  const { searchQuery } = useContext(TrackerSearchContext);

  const navigation = useNavigation<any>();

  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<Job | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pendingJob, setPendingJob] = useState<Job | null>(null);
  const [resetSwipe, setResetSwipe] = useState(0);

  const tomorrow = (() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
  })();

  // Filter jobs based on search query
  const filteredJobs = [...appliedJobs].reverse().filter((job) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      job.title?.toLowerCase().includes(query) ||
      job.company?.toLowerCase().includes(query) ||
      job.location?.toLowerCase().includes(query)
    );
  });

  const openDetails = (job: Job) => {
    setSelected(job);
    setVisible(true);
  };

  const closeDetails = () => {
    setVisible(false);
    setResetSwipe((n) => n + 1);
  };

  const openInterviewPicker = (job: Job) => {
    setPendingJob(job);
    setPickerVisible(true);
  };

  const handleInterviewConfirm = (date: Date) => {
    if (!pendingJob) return;

    const jobUpdated: Job = {
      ...pendingJob,
      interviewAt: date,
    };

    removeAppliedJob(pendingJob.id);
    decrementApplied();
    addInterviewJob(jobUpdated);
    incrementInterviews();

    setPendingJob(null);
    navigation.navigate('Interviews');
  };

  const deleteJob = (job: Job) => {
    removeAppliedJob(job.id);
    decrementApplied();
  };

  const moveToSaved = (job: Job) => {
    removeAppliedJob(job.id);
    decrementApplied();
    addSavedJob(job);
    incrementSaved();
    navigation.navigate('Saved');
  };

  return (
    <View
      className="flex-1 bg-gray-50 dark:bg-black"
      style={{ backgroundColor: colors.background }}>
      {/* Instructions */}
      <Text className="px-4 py-2 text-xs text-slate-400 dark:text-neutral-500">
        Swipe right to schedule interview • Swipe left to delete
      </Text>

      <FlatList
        data={filteredJobs}
        keyExtractor={(j) => String(j.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <DraggableJobCard
            onMoveRight={() => openInterviewPicker(item)}
            onMoveLeft={() => deleteJob(item)}
            onPress={() => openDetails(item)}
            resetSignal={resetSwipe}
            showLeftAction={true}
            showRightAction={true}>
            <TrackerJobCard job={item} />
          </DraggableJobCard>
        )}
        ListEmptyComponent={
          <View className="items-center justify-center py-16">
            <Text className="text-base text-slate-400 dark:text-neutral-500">
              {searchQuery ? 'No jobs match your search' : 'No applied jobs yet'}
            </Text>
            <Text className="mt-1 text-sm text-slate-400 dark:text-neutral-500">
              {searchQuery ? 'Try a different search term' : 'Jobs you apply to will appear here'}
            </Text>
          </View>
        }
      />

      {/* Details Modal */}
      <Modal visible={visible} animationType="slide" transparent onRequestClose={closeDetails}>
        <Pressable className="flex-1 bg-black/50" onPress={closeDetails} />
        <View className="absolute inset-x-0 bottom-0 max-h-[85%] rounded-t-3xl bg-white dark:bg-[#111111]">
          <View className="items-center pt-3">
            <View className="h-1.5 w-12 rounded-full bg-blue-50 dark:bg-[#222222]" />
          </View>
          <Pressable className="absolute right-4 top-3 p-2" onPress={closeDetails}>
            <X size={20} color={isDark ? '#a3a3a3' : '#64748b'} />
          </Pressable>
          {selected && (
            <View className="mt-4 flex-1">
              <JobCard job={selected} />

              {/* Action Buttons */}
              <View className="gap-3 px-4 pb-6">
                {/* Primary CTA */}
                <Pressable
                  onPress={() => {
                    closeDetails();
                    openInterviewPicker(selected);
                  }}
                  className="w-full rounded-xl bg-blue-600 py-3 dark:bg-white">
                  <Text className="text-center font-semibold text-white dark:text-black">
                    Schedule Interview
                  </Text>
                </Pressable>

                {/* Move to Saved Button */}
                <Pressable
                  onPress={() => {
                    moveToSaved(selected);
                    closeDetails();
                  }}
                  className="w-full flex-row items-center justify-center rounded-xl border border-blue-50 bg-gray-50 py-3 dark:border-[#222222] dark:bg-[#1a1a1a]">
                  <Bookmark size={18} color={isDark ? '#a3a3a3' : '#64748b'} />
                  <Text className="ml-2 font-semibold text-slate-500 dark:text-neutral-400">
                    Move to Saved
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </View>
      </Modal>

      {/* Interview Date/Time Picker */}
      <DateTimePickerModal
        visible={pickerVisible}
        onClose={() => {
          setPickerVisible(false);
          setPendingJob(null);
          setResetSwipe((n) => n + 1);
        }}
        onConfirm={handleInterviewConfirm}
        minimumDate={tomorrow}
        title="Schedule Interview"
        subtitle={pendingJob ? `${pendingJob.title} @ ${pendingJob.company}` : undefined}
      />
    </View>
  );
}
