// pages/Interviews.tsx
import React, { useState, useContext } from 'react';
import { View, Text, FlatList, Pressable, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAnalytics } from '../data/AnalyticsContext';
import { useTheme } from '../components/ThemeProvider';
import { TrackerSearchContext } from '../navigation/TrackerNavigator';
import TrackerJobCard from '../components/Tracker/TrackerJobCard';
import DraggableJobCard from '../components/Analytics/DraggableJobCard';
import DateTimePickerModal from '../components/Tracker/DateTimePickerModal';
import JobCard from '../components/Dashboard/JobCard';
import type { Job } from '../data/JobTypes';
import { X, Calendar, Bookmark } from 'lucide-react-native';

function formatInterviewLabel(date: Date | null) {
  if (!date) return '';
  return date.toLocaleString('en-AU', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export default function Interviews() {
  const {
    interviews,
    interviewJobs,
    removeInterviewJob,
    decrementInterviews,
    addOfferJob,
    incrementOffers,
    updateInterviewJob,
    addSavedJob,
    incrementSaved,
  } = useAnalytics();
  const { isDark, colors } = useTheme();
  const { searchQuery } = useContext(TrackerSearchContext);

  const navigation = useNavigation<any>();

  const [detailsVisible, setDetailsVisible] = useState(false);
  const [selected, setSelected] = useState<Job | null>(null);
  const [decisionVisible, setDecisionVisible] = useState(false);
  const [pendingJob, setPendingJob] = useState<Job | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [resetSwipe, setResetSwipe] = useState(0);

  const tomorrow = (() => {
    const t = new Date();
    return new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1);
  })();

  // Filter jobs based on search query
  const filteredJobs = [...interviewJobs].reverse().filter((job) => {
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
    setDetailsVisible(true);
  };

  const closeDetails = () => {
    setDetailsVisible(false);
    setResetSwipe((n) => n + 1);
  };

  const openDecision = (job: Job) => {
    setPendingJob(job);
    setDecisionVisible(true);
  };

  const closeDecision = () => {
    setDecisionVisible(false);
    setPendingJob(null);
    setResetSwipe((n) => n + 1);
  };

  const chooseOffer = () => {
    if (!pendingJob) return;
    removeInterviewJob(pendingJob.id);
    decrementInterviews();
    addOfferJob(pendingJob);
    incrementOffers();
    closeDecision();
    navigation.navigate('Offers');
  };

  const chooseAnother = () => {
    closeDecision();
    setPickerVisible(true);
  };

  const handleInterviewConfirm = (date: Date) => {
    if (!pendingJob) return;
    const updated: Job = { ...pendingJob, interviewAt: date };
    updateInterviewJob(updated);
    setPendingJob(null);
  };

  const deleteJob = (job: Job) => {
    removeInterviewJob(job.id);
    decrementInterviews();
  };

  const moveToSaved = (job: Job) => {
    removeInterviewJob(job.id);
    decrementInterviews();
    const savedJob: Job = { ...job, interviewAt: null };
    addSavedJob(savedJob);
    incrementSaved();
    navigation.navigate('Saved');
  };

  return (
    <View
      className="flex-1 bg-gray-50 dark:bg-black"
      style={{ backgroundColor: colors.background }}>
      {/* Instructions */}
      <Text className="px-4 py-2 text-xs text-slate-400 dark:text-neutral-500">
        Swipe right to update stage • Swipe left to delete
      </Text>

      <FlatList
        data={filteredJobs}
        keyExtractor={(j) => String(j.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View>
            <DraggableJobCard
              onMoveRight={() => openDecision(item)}
              onMoveLeft={() => deleteJob(item)}
              onPress={() => openDetails(item)}
              resetSignal={resetSwipe}
              showLeftAction={true}
              showRightAction={true}>
              <TrackerJobCard job={item} />
            </DraggableJobCard>
            {/* Interview Date Badge */}
            {item.interviewAt && (
              <View className="-mt-1 mb-3 ml-4 flex-row items-center">
                <Calendar size={12} color={isDark ? '#3b82f6' : '#2563eb'} />
                <Text className="ml-1 text-xs font-medium text-blue-600 dark:text-blue-500">
                  Interview: {formatInterviewLabel(new Date(item.interviewAt))}
                </Text>
              </View>
            )}
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center justify-center py-16">
            <Text className="text-base text-slate-400 dark:text-neutral-500">
              {searchQuery ? 'No jobs match your search' : 'No interviews scheduled'}
            </Text>
            <Text className="mt-1 text-sm text-slate-400 dark:text-neutral-500">
              {searchQuery
                ? 'Try a different search term'
                : 'Schedule interviews from your applied jobs'}
            </Text>
          </View>
        }
      />

      {/* Details Modal */}
      <Modal
        visible={detailsVisible}
        animationType="slide"
        transparent
        onRequestClose={closeDetails}>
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
              <View className="gap-3 px-4 pb-6">
                <View className="flex-row gap-3">
                  {/* Success - Got Offer */}
                  <Pressable
                    onPress={() => {
                      closeDetails();
                      openDecision(selected);
                    }}
                    className="flex-1 rounded-xl bg-emerald-500 py-3 dark:bg-green-500">
                    <Text className="text-center font-semibold text-white">Got Offer 🎉</Text>
                  </Pressable>
                  {/* Secondary - Another Interview */}
                  <Pressable
                    onPress={() => {
                      closeDetails();
                      setPendingJob(selected);
                      setPickerVisible(true);
                    }}
                    className="flex-1 rounded-xl border border-blue-600 py-3 dark:border-white">
                    <Text className="text-center font-semibold text-blue-600 dark:text-white">
                      Another Interview
                    </Text>
                  </Pressable>
                </View>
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

      {/* Decision modal */}
      <Modal
        visible={decisionVisible}
        animationType="fade"
        transparent
        onRequestClose={closeDecision}>
        <Pressable
          className="flex-1 items-center justify-center bg-black/50"
          onPress={closeDecision}>
          <Pressable
            className="w-11/12 rounded-2xl bg-white p-5 dark:bg-[#111111]"
            onPress={(e) => e.stopPropagation()}>
            <Text className="mb-2 text-lg font-bold text-slate-800 dark:text-white">
              Update Stage
            </Text>
            {pendingJob && (
              <Text className="mb-6 text-sm text-slate-500 dark:text-neutral-400">
                {pendingJob.title} @ {pendingJob.company}
              </Text>
            )}
            {/* Success - Got Offer */}
            <Pressable
              onPress={chooseOffer}
              className="mb-3 w-full rounded-xl bg-emerald-500 px-4 py-3 dark:bg-green-500">
              <Text className="text-center font-semibold text-white">I have an offer 🎉</Text>
            </Pressable>
            {/* Secondary - Another Interview */}
            <Pressable
              onPress={chooseAnother}
              className="w-full rounded-xl border border-blue-600 px-4 py-3 dark:border-white">
              <Text className="text-center font-semibold text-blue-600 dark:text-white">
                Another interview
              </Text>
            </Pressable>
            <Pressable
              onPress={closeDecision}
              className="mt-4 self-end rounded-full border border-blue-50 px-4 py-2 dark:border-[#222222]">
              <Text className="text-slate-500 dark:text-neutral-400">Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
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
        title="Schedule Next Interview"
        subtitle={pendingJob ? `${pendingJob.title} @ ${pendingJob.company}` : undefined}
      />
    </View>
  );
}
