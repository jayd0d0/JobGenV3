import { useState, useEffect, useContext } from 'react';
import { View, ActivityIndicator, Text, ScrollView } from 'react-native';
import { datedJob, getSeenJobs } from '@/lib/storage';
import { fetchJobgenHistory, HistoryItem } from '@/lib/jobgen';
import { AuthContext } from '@/context/AuthContext';
import { BarChart } from 'react-native-gifted-charts';
import MultiSwitch from '@/components/Analytics/MultiSwitch';
import ReportMetric from '@/components/Analytics/ReportMetric';
import { Flame } from 'lucide-react-native';
import { useAnalytics } from '@/data/AnalyticsContext';
import { useTheme } from '@/components/ThemeProvider';
import { Job, mockSavedJobs, mockAppliedJobs, mockSeenJobs } from '@/data/MockData';
import SegmentedProgressBar from '@/components/Analytics/SegmentedProgressBar';

type WeekDay = 'Mon' | 'Tues' | 'Wed' | 'Thurs' | 'Fri' | 'Sat' | 'Sun';

type TimeFrame = 'Week' | 'Fortnight' | 'Month';
type DatedJob = {
  jobId: string;
  date: string;
};

type StackObj = {
  value: number;
  color: string;
};

type BarChartEntry = {
  stacks: StackObj[];
  label: string;
};
type StackData = BarChartEntry[];

const stackColours = {
  Seen: '#A0A0A0',
  Saved: '#007D7D',
  Applied: '#2B6BF5',
  Interview: '#FFCE1B',
  Offer: '#8B5CF6',
  referenceLine: '255,165,0',
};

const days: WeekDay[] = ['Sun', 'Mon', 'Tues', 'Wed', 'Thurs', 'Fri', 'Sat'];

const getLast7Days = (): string[] => {
  const days: string[] = [];
  const today = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
};

/**
 * takes default Date string and convert to "YYYY-MM-DD" format
 */
const formateHistoryDate = (dateString: string): string => {
  const [monthDay, yearAnd] = dateString.split(',');
  const [monthStr, dayStr] = monthDay.split(' ');

  const yearStr = yearAnd.split(' ')[1];

  const monthMap: Record<string, number> = {
    Jan: 0,
    Feb: 1,
    Mar: 2,
    Apr: 3,
    May: 4,
    Jun: 5,
    Jul: 6,
    Aug: 7,
    Sep: 8,
    Oct: 9,
    Nov: 10,
    Dec: 11,
  };

  const month = monthMap[monthStr];
  const day = parseInt(dayStr, 10);
  const year = parseInt(yearStr, 10);

  const date = new Date(year, month, day);

  return date.toISOString().split('T')[0];
};

type StatusTally = {
  Seen: number;
  Saved: number;
  Applied: number;
};
type DateStacks = {
  [date: string]: StatusTally;
};

const formatSeenDate = (dateString: string): string => {
  const date = new Date(parseInt(dateString, 10));

  return date.toISOString().split('T')[0];
};

/**
 * Takes an object which holds tallies for each date and returns the same object without any entries older than a month.
 */
const trimDates = (dateStacks: DateStacks): DateStacks => {
  const oneMonthAgo = new Date();
  oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

  const trimmedStacks: DateStacks = {};

  for (const [key, value] of Object.entries(dateStacks)) {
    const date = new Date(key);
    if (!isNaN(date.getTime()) && date >= oneMonthAgo) {
      trimmedStacks[key] = value;
    }
  }
  return trimmedStacks;
};

/**
 * Takes a Json object that include each date which any value and the tally for each category
 * and returns a formatted object for the BarChart component which has values for everyday in the last
 * month
 */
const formatStackData = (stacksWithDates: DateStacks): StackData => {
  const now = new Date();

  const stackData: StackData = [];
  for (let i = 27; i >= 0; i--) {
    const currDate = new Date();
    currDate.setDate(now.getDate() - i);
    const currDateString = currDate.toISOString().split('T')[0];

    const weekDay: WeekDay = days[currDate.getDay()];
    const stack1 = { value: 0, color: stackColours.Saved };
    const stack2 = { value: 0, color: stackColours.Applied };
    const stack3 = { value: 0, color: stackColours.Seen };

    if (currDateString in stacksWithDates) {
      stack1.value = stacksWithDates[currDateString].Saved;
      stack2.value = stacksWithDates[currDateString].Applied;
      stack3.value = stacksWithDates[currDateString].Seen;
    }

    const dayEntry: BarChartEntry = { stacks: [stack1, stack2, stack3], label: weekDay };
    stackData.push(dayEntry);
  }

  return stackData;
};

/**
 * takes returned items from fetchHistoryItems() and from getSeenJobs() and returns a list suitable for
 * react-native-gifted-charts stacked bar chart
 */
const processData = (savedJobs: Job[], appliedJobs: Job[], seenJobs: DatedJob[]) => {
  const savedIds = new Set(savedJobs.map((item) => item.id));

  const appliedIds = new Set(appliedJobs.map((item) => item.id));
  const totalActionedIds = new Set([...savedIds, ...appliedIds]);

  const savedData = savedJobs.map((job) => {
    return {
      jobId: job.id,
      status: 'Saved',
      job_created_date: formateHistoryDate(job.savedDate ? job.savedDate : ''),
    };
  });

  const appliedData = appliedJobs.map((job) => {
    return {
      jobId: job.id,
      status: 'Applied',
      job_created_date: formateHistoryDate(job.savedDate ? job.savedDate : ''),
    };
  });

  const totalActioned = [...savedData, ...appliedData];

  const filteredSeen: DatedJob[] = seenJobs.filter(
    (job) => !totalActionedIds.has(parseInt(job.jobId))
  );

  const formattedSeen = filteredSeen.map((datedJob) => {
    return {
      jobId: parseInt(datedJob.jobId),
      status: 'Seen',
      job_created_date: formatSeenDate(datedJob.date),
    };
  });
  const stacksWithDate: any = {};

  totalActioned.forEach((item) => {
    if (item.job_created_date in stacksWithDate) {
      stacksWithDate[item.job_created_date][item.status] += 1;
    } else {
      stacksWithDate[item.job_created_date] = { Seen: 0, Saved: 0, Applied: 0 };
      stacksWithDate[item.job_created_date][item.status] += 1;
    }
  });

  formattedSeen.forEach((item) => {
    if (item.job_created_date in stacksWithDate) {
      stacksWithDate[item.job_created_date][item.status] += 1;
    } else {
      stacksWithDate[item.job_created_date] = { Seen: 0, Saved: 0, Applied: 0 };
      stacksWithDate[item.job_created_date][item.status] += 1;
    }
  });
  const trimmedStacksWithDate = trimDates(stacksWithDate);

  const barChartData: StackData = formatStackData(trimmedStacksWithDate);

  return barChartData;
};

const computeDailyAverage = (data: StackData): number => {
  let total = 0;

  data.forEach((entry) => {
    entry.stacks.forEach((stack) => {
      total += stack.value;
    });
  });
  const average = Math.ceil(total / data.length);

  return average;
};

/**
 * Finds the longest streak based on any activity in a day over the whole month
 */
const computeLongestStreak = (data: StackData): number => {
  let longestStreak = 0;
  let currStreak = 0;

  for (const item of data) {
    const hasValue = item.stacks.some((stack) => stack.value > 0);

    if (hasValue) {
      currStreak++;
      longestStreak = Math.max(longestStreak, currStreak);
    } else {
      currStreak = 0;
    }
  }

  return longestStreak;
};

/**
 * returns array with sliced data and labels reduced accordingly
 */
const timeFrameFormat = (data: StackData, duration: number): StackData => {
  const slicedData = data.slice(-duration);
  const labelledData = slicedData.map((item) => ({
    ...item,
    label: duration > 14 ? '' : duration > 7 ? item.label[0] : item.label,
  }));
  return labelledData;
};

const getMaxValue = (data: StackData): number => {
  const sums = data.map((item) => item.stacks.reduce((acc, obj) => acc + obj.value, 0));
  const maxSum = Math.max(...sums);
  return maxSum;
};

const getTodayTotal = (data: StackData): number => {
  return data[data.length - 1].stacks.reduce((acc, obj) => acc + obj.value, 0);
};

const Report = () => {
  const { isDark, colors } = useTheme();
  const [isLoading, setLoading] = useState<boolean>(false);
  const [historyJobs, setHistoryJobs] = useState<HistoryItem[]>([]);
  const [seen, setSeen] = useState<DatedJob[]>([]);
  const [barChartData, setBarChartData] = useState(
    processData(mockSavedJobs, mockAppliedJobs, seen)
  );
  const { jwt } = useContext(AuthContext);
  const { savedJobs, appliedJobs, interviewJobs, offerJobs, streak } = useAnalytics();

  const mockDailyGoal = 3;

  const slicedData = timeFrameFormat(barChartData, 7);
  const [renderedData, setRenderedData] = useState(slicedData);
  const dailyAverage = computeDailyAverage(renderedData);
  const longestStreak = computeLongestStreak(barChartData);
  const maxVal = getMaxValue(barChartData);
  const todayTotal = getTodayTotal(barChartData);
  const chartMaxVal = maxVal + 1;
  const switchOptions = ['Week', 'Fortnight', 'Month'];
  const [option, setOption] = useState<string>('Week');

  const onSwitch = (option: string) => {
    if (option === 'Week') {
      setRenderedData(timeFrameFormat(barChartData, 7));
    } else if (option === 'Fortnight') {
      setRenderedData(timeFrameFormat(barChartData, 14));
    } else {
      setRenderedData(timeFrameFormat(barChartData, 28));
    }

    setOption(option);
  };

  const chartWidth = 330;
  const nBars = renderedData.length;
  const spacingCoefficient = 0.2;
  const barCoefficient = 0.66;
  const spacing = (chartWidth / nBars) * spacingCoefficient;
  const barWidth = (chartWidth / nBars) * barCoefficient;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const seenJobs: datedJob[] = await getSeenJobs();

        setSeen(seenJobs);
        setBarChartData(processData(mockSavedJobs, mockAppliedJobs, seen));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [option]);

  const legendItems = [
    { color: stackColours.Saved, label: 'Saved' },
    { color: stackColours.Applied, label: 'Applied' },
    { color: stackColours.Interview, label: 'Interview' },
    { color: stackColours.Offer, label: 'Offer' },
    { color: stackColours.Seen, label: 'Seen' },
    { color: `rgb(${stackColours.referenceLine})`, label: 'Daily Goal' },
  ];

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'flex-start',
        backgroundColor: colors.background,
        paddingTop: 20,
      }}>
      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingVertical: 20,
            gap: 10,
            minHeight: '100%',
            maxWidth: '100%',
          }}
          showsVerticalScrollIndicator={false}>
          <View
            style={{
              marginBottom: 8,
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              paddingHorizontal: 8,
            }}>
            <Text style={{ fontSize: 30, fontWeight: '500', color: colors.textPrimary }}>
              {option === 'Week' ? 'Weekly' : option === 'Fortnight' ? 'Fortnightly' : 'Monthly'}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Text
                style={{
                  marginRight: 8,
                  fontSize: 20,
                  fontWeight: 'bold',
                  color: colors.textMuted,
                }}>
                Daily Average:
              </Text>
              <Text style={{ fontSize: 32, fontWeight: '600', color: colors.success }}>
                {dailyAverage}
              </Text>
            </View>
          </View>
          <View
            style={{
              overflow: 'hidden',
              borderRadius: 8,
              backgroundColor: colors.card,
              padding: 12,
              shadowColor: '#000',
              shadowOpacity: isDark ? 0.3 : 0.1,
              shadowRadius: 4,
              elevation: 2,
            }}>
            <BarChart
              maxValue={chartMaxVal}
              width={chartWidth}
              barWidth={barWidth}
              spacing={spacing}
              stackData={renderedData}
              showFractionalValues={false}
              noOfSections={chartMaxVal}
              roundedTop
              isAnimated
              disableScroll
              showReferenceLine1
              referenceLine1Position={mockDailyGoal}
              referenceLine1Config={{
                color: `rgb(${stackColours.referenceLine}, 0.7)`,
                thickness: 4,
                dashWidth: -1,
              }}
              xAxisColor={colors.separator}
              yAxisColor={colors.separator}
              xAxisLabelTextStyle={{ color: colors.textMuted }}
              yAxisTextStyle={{ color: colors.textMuted }}
            />
          </View>
          <View
            style={{
              marginBottom: 16,
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 16,
            }}>
            {legendItems.map((item, index) => (
              <View key={index} style={{ flexDirection: 'row', gap: 8 }}>
                <View
                  style={{
                    height: 24,
                    width: 24,
                    borderRadius: 12,
                    backgroundColor: item.color,
                  }}
                />
                <Text style={{ color: colors.textSecondary }}>{item.label}</Text>
              </View>
            ))}
          </View>
          <MultiSwitch value={option} onChange={onSwitch} options={switchOptions} />
          <View
            style={{
              marginVertical: 12,
              height: 1,
              width: '100%',
              borderRadius: 1,
              backgroundColor: colors.separator,
            }}
          />
          <View>
            <ReportMetric>
              <Flame size={30} color={'#FF7A59'} strokeWidth={4} />
              <Text
                style={{
                  marginRight: 12,
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: colors.textSecondary,
                }}>
                Longest Streak :
              </Text>
              <Text style={{ fontSize: 32, fontWeight: '900', color: colors.error }}>
                {longestStreak}
              </Text>
            </ReportMetric>
            <ReportMetric>
              <View
                style={{
                  height: 36,
                  width: '90%',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                }}>
                <Text style={{ fontSize: 20, fontWeight: 'bold', color: colors.textPrimary }}>
                  Until Daily Goal
                </Text>
                <SegmentedProgressBar
                  segments={mockDailyGoal}
                  filledSegments={todayTotal}
                  height={20}
                  filledColor="#65FE08"
                  emptyColor={isDark ? colors.surfaceSecondary : '#d3d3d3fb'}
                />
              </View>
            </ReportMetric>
          </View>
        </ScrollView>
      )}
    </View>
  );
};

export default Report;
