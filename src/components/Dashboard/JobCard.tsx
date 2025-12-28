import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { MapPin, CircleDollarSign, Briefcase, Clock2 } from 'lucide-react-native';
import { useTheme } from '../ThemeProvider';

interface JobCardProps {
  job: {
    id: string;
    title: string;
    company: string;
    location: string;
    salary: string;
    type: string;
    mode: string;
    datePosted: string;
    matchPercentage: number;
    skillsRequired?: string[];
    description?: string;
  };
}

export default function JobCard({ job }: JobCardProps) {
  const { isDark, colors } = useTheme();

  if (!job) return null;

  return (
    <View className="flex-1 p-5">
      {/* Job Title & Match Score */}
      <View className="flex-row items-start justify-between">
        <View className="flex-1 pr-3">
          <Text className="text-xl font-bold text-slate-800 dark:text-white">{job.title}</Text>
        </View>

        {/* Match Score Chip - Success/Salary styling */}
        <View className="rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 dark:border-transparent dark:bg-green-900/30">
          <Text className="text-sm font-bold text-emerald-600 dark:text-green-400">
            {job.matchPercentage || 0}%
          </Text>
        </View>
      </View>

      <Text className="mt-1 text-lg font-semibold text-slate-800 dark:text-white">
        {job.company}
      </Text>

      {/* Job Info */}
      <View className="mb-4 mt-3">
        <View className="mb-1 flex-row items-center">
          <MapPin size={16} color={isDark ? '#3b82f6' : '#2563eb'} />
          <Text className="ml-2 text-base text-slate-500 dark:text-neutral-400">
            {job.location}
          </Text>
        </View>

        <View className="mb-1 flex-row items-center">
          <CircleDollarSign size={16} color={isDark ? '#4ade80' : '#059669'} />
          <Text className="ml-2 text-base text-slate-500 dark:text-neutral-400">{job.salary}</Text>
        </View>

        <View className="mb-1 flex-row items-center">
          <Briefcase size={16} color={isDark ? '#fbbf24' : '#92400e'} />
          <Text className="ml-2 text-base text-slate-500 dark:text-neutral-400">
            {job.type}, {job.mode}
          </Text>
        </View>

        <View className="flex-row items-center">
          <Clock2 size={16} color={isDark ? '#fbbf24' : '#d97706'} />
          <Text className="ml-2 text-base text-slate-500 dark:text-neutral-400">
            Posted: {job.datePosted ? new Date(job.datePosted).toLocaleDateString() : 'Unknown'}
          </Text>
        </View>
      </View>

      {/* Skills */}
      {job.skillsRequired && job.skillsRequired.length > 0 && (
        <>
          <Text className="mb-2 text-sm font-semibold text-slate-800 dark:text-white">
            Skills Required:
          </Text>

          <View>
            {[0, 1].map((row) => (
              <ScrollView
                key={row}
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-1">
                {(job.skillsRequired ?? [])
                  .slice()
                  .sort((a: string, b: string) => {
                    const aMatched = a.includes('✓') || a.includes('(✓)');
                    const bMatched = b.includes('✓') || b.includes('(✓)');
                    return aMatched === bMatched ? 0 : aMatched ? -1 : 1;
                  })
                  .filter((_: any, i: number) => (row === 0 ? i % 2 === 0 : i % 2 === 1))
                  .map((skill: string, i: number) => {
                    const isMatched = skill.includes('✓') || skill.includes('(✓)');
                    const displayName = skill.replace('(✓)', '').trim();

                    return (
                      <View
                        key={i}
                        className={`mr-2 rounded-full border px-3 py-0.5 ${
                          isMatched
                            ? 'border-blue-200 bg-blue-50 dark:border-blue-500/50 dark:bg-blue-900/30'
                            : 'border-gray-200 bg-gray-100 dark:border-neutral-700 dark:bg-neutral-800'
                        }`}>
                        <Text
                          className={`text-xs font-medium ${
                            isMatched
                              ? 'text-blue-600 dark:text-blue-400'
                              : 'text-slate-500 dark:text-neutral-400'
                          }`}
                          numberOfLines={1}>
                          {displayName}
                        </Text>
                      </View>
                    );
                  })}
              </ScrollView>
            ))}
          </View>
        </>
      )}

      <View className="my-2 h-[1px] bg-blue-50 dark:bg-[#222222]" />

      {/* Job Description */}
      <ScrollView
        className="mt-1 flex-1"
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator>
        <Text className="whitespace-pre-line text-sm text-slate-500 dark:text-neutral-400">
          {job.description || 'No description available'}
        </Text>
      </ScrollView>
    </View>
  );
}
