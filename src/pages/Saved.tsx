// pages/Saved.tsx
import React, { useState, useContext } from 'react';
import { View, Text, FlatList, Pressable, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAnalytics } from '../data/AnalyticsContext';
import { useTheme } from '../components/ThemeProvider';
import { TrackerSearchContext } from '../navigation/TrackerNavigator';
import JobCard from '../components/Dashboard/JobCard';
import TrackerJobCard from '../components/Tracker/TrackerJobCard';
import DraggableJobCard from '../components/Analytics/DraggableJobCard';
import type { Job } from '../data/JobTypes';
import { X } from 'lucide-react-native';

export default function Saved() {
  const { saved, savedJobs, removeSavedJob, decrementSaved, incrementApplied, addAppliedJob } =
    useAnalytics();
  const { isDark, colors } = useTheme();
  const { searchQuery } = useContext(TrackerSearchContext);

  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<Job | null>(null);
  const [resetSwipe, setResetSwipe] = useState(0);

  const navigation = useNavigation<any>();

  // Filter jobs based on search query
  const filteredJobs = [...savedJobs].reverse().filter((job) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      job.title?.toLowerCase().includes(query) ||
      job.company?.toLowerCase().includes(query) ||
      job.location?.toLowerCase().includes(query)
    );
  });

  const open = (job: Job) => {
    setSelected(job);
    setVisible(true);
  };
  const close = () => {
    setVisible(false);
    setResetSwipe((n) => n + 1);
  };

  const moveToApplied = (job: Job) => {
    removeSavedJob(job.id);
    decrementSaved();
    addAppliedJob(job);
    incrementApplied();
    navigation.navigate('Applied');
  };

  const deleteJob = (job: Job) => {
    removeSavedJob(job.id);
    decrementSaved();
  };

  return (
    <View
      className="flex-1 bg-gray-50 dark:bg-black"
      style={{ backgroundColor: colors.background }}>
      {/* Instructions */}
      <Text className="px-4 py-2 text-xs text-slate-400 dark:text-neutral-500">
        Swipe right to apply • Swipe left to delete • Tap for details
      </Text>

      <FlatList
        data={filteredJobs}
        keyExtractor={(j) => String(j.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <DraggableJobCard
            onMoveRight={() => moveToApplied(item)}
            onMoveLeft={() => deleteJob(item)}
            onPress={() => open(item)}
            resetSignal={resetSwipe}
            showLeftAction={true}
            showRightAction={true}>
            <TrackerJobCard job={item} />
          </DraggableJobCard>
        )}
        ListEmptyComponent={
          <View className="items-center justify-center py-16">
            <Text className="text-base text-slate-400 dark:text-neutral-500">
              {searchQuery ? 'No jobs match your search' : 'No saved jobs yet'}
            </Text>
            <Text className="mt-1 text-sm text-slate-400 dark:text-neutral-500">
              {searchQuery ? 'Try a different search term' : 'Swipe left on jobs to save them here'}
            </Text>
          </View>
        }
      />

      {/* Job bottom sheet */}
      <Modal visible={visible} animationType="slide" transparent onRequestClose={close}>
        <Pressable className="flex-1 bg-black/50" onPress={close} />

        <View className="absolute inset-x-0 bottom-0 max-h-[88%] rounded-t-3xl bg-white dark:bg-[#111111]">
          <View className="items-center pt-3">
            <View className="h-1.5 w-12 rounded-full bg-blue-50 dark:bg-[#222222]" />
          </View>

          <Pressable className="absolute right-4 top-3 p-2" onPress={close}>
            <X size={20} color={isDark ? '#a3a3a3' : '#64748b'} />
          </Pressable>

          <View className="flex-1">
            {selected && (
              <View className="flex-1">
                <JobCard job={selected} />

                {/* Apply Button - Primary CTA */}
                <View className="px-4 pb-6">
                  <Pressable
                    onPress={() => {
                      moveToApplied(selected);
                      close();
                    }}
                    className="w-full rounded-xl bg-blue-600 py-3 dark:bg-white">
                    <Text className="text-center text-base font-semibold text-white dark:text-black">
                      Apply
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}
