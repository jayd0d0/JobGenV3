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
import { X, PartyPopper, Bookmark } from 'lucide-react-native';

export default function Offers() {
  const { offers, offerJobs, removeOfferJob, decrementOffers, addSavedJob, incrementSaved } =
    useAnalytics();
  const { isDark, colors } = useTheme();
  const { searchQuery } = useContext(TrackerSearchContext);

  const navigation = useNavigation<any>();

  const [visible, setVisible] = useState(false);
  const [selected, setSelected] = useState<Job | null>(null);
  const [resetSwipe, setResetSwipe] = useState(0);

  // Filter jobs based on search query
  const filteredJobs = [...offerJobs].reverse().filter((job) => {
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

  const deleteJob = (job: Job) => {
    removeOfferJob(job.id);
    decrementOffers();
  };

  const moveToSaved = (job: Job) => {
    removeOfferJob(job.id);
    decrementOffers();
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
        Swipe left to delete • Tap for details
      </Text>

      <FlatList
        data={filteredJobs}
        keyExtractor={(j) => String(j.id)}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View>
            <DraggableJobCard
              onMoveLeft={() => deleteJob(item)}
              onPress={() => open(item)}
              resetSignal={resetSwipe}
              showLeftAction={true}
              showRightAction={false}>
              <TrackerJobCard job={item} />
            </DraggableJobCard>
            {/* Offer Badge */}
            <View className="-mt-1 mb-3 ml-4 flex-row items-center">
              <PartyPopper size={12} color={isDark ? '#4ade80' : '#059669'} />
              <Text className="ml-1 text-xs font-medium text-emerald-600 dark:text-green-400">
                You have an offer!
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center justify-center py-16">
            <Text className="text-base text-slate-400 dark:text-neutral-500">
              {searchQuery ? 'No jobs match your search' : 'No offers yet'}
            </Text>
            <Text className="mt-1 text-sm text-slate-400 dark:text-neutral-500">
              {searchQuery ? 'Try a different search term' : "Keep applying - you've got this! 💪"}
            </Text>
          </View>
        }
      />

      {/* job card modal */}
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

                {/* Move to Saved Button */}
                <View className="px-4 pb-6">
                  <Pressable
                    onPress={() => {
                      moveToSaved(selected);
                      close();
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
        </View>
      </Modal>
    </View>
  );
}
