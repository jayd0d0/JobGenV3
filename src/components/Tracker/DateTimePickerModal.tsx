import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, Modal, ScrollView } from 'react-native';
import { Calendar, Clock, ChevronLeft, ChevronRight, X } from 'lucide-react-native';
import { useTheme } from '../ThemeProvider';

type Props = {
  visible: boolean;
  onClose: () => void;
  onConfirm: (date: Date) => void;
  minimumDate?: Date;
  initialDate?: Date;
  title?: string;
  subtitle?: string;
};

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function DateTimePickerModal({
  visible,
  onClose,
  onConfirm,
  minimumDate,
  title = 'Schedule Interview',
  subtitle,
}: Props) {
  const { isDark, colors } = useTheme();

  const [step, setStep] = useState<'date' | 'time'>('date');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedHour, setSelectedHour] = useState(9);
  const [selectedMinute, setSelectedMinute] = useState(0);
  const [selectedPeriod, setSelectedPeriod] = useState<'AM' | 'PM'>('AM');
  const [viewMonth, setViewMonth] = useState(new Date().getMonth());
  const [viewYear, setViewYear] = useState(new Date().getFullYear());

  useEffect(() => {
    if (visible) {
      setStep('date');
      setSelectedDate(null);
      const now = new Date();
      setViewMonth(now.getMonth());
      setViewYear(now.getFullYear());
      setSelectedHour(9);
      setSelectedMinute(0);
      setSelectedPeriod('AM');
    }
  }, [visible]);

  const getDaysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (month: number, year: number) => new Date(year, month, 1).getDay();

  const isDateDisabled = (day: number) => {
    if (!minimumDate) return false;
    const date = new Date(viewYear, viewMonth, day);
    const minDate = new Date(
      minimumDate.getFullYear(),
      minimumDate.getMonth(),
      minimumDate.getDate()
    );
    return date < minDate;
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear()
    );
  };

  const isSelected = (day: number) => {
    if (!selectedDate) return false;
    return (
      day === selectedDate.getDate() &&
      viewMonth === selectedDate.getMonth() &&
      viewYear === selectedDate.getFullYear()
    );
  };

  const handleDateSelect = (day: number) => {
    if (isDateDisabled(day)) return;
    setSelectedDate(new Date(viewYear, viewMonth, day));
  };

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  const handleConfirm = () => {
    if (!selectedDate) return;
    let hour = selectedHour;
    if (selectedPeriod === 'PM' && hour !== 12) hour += 12;
    if (selectedPeriod === 'AM' && hour === 12) hour = 0;
    const finalDate = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      hour,
      selectedMinute
    );
    onConfirm(finalDate);
    onClose();
  };

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(viewMonth, viewYear);
    const firstDay = getFirstDayOfMonth(viewMonth, viewYear);
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);

    return (
      <View>
        <View className="mb-4 flex-row items-center justify-between">
          <Pressable onPress={handlePrevMonth} className="p-2">
            <ChevronLeft size={24} color={colors.icon} />
          </Pressable>
          <Text className="text-lg font-bold" style={{ color: colors.textPrimary }}>
            {MONTHS[viewMonth]} {viewYear}
          </Text>
          <Pressable onPress={handleNextMonth} className="p-2">
            <ChevronRight size={24} color={colors.icon} />
          </Pressable>
        </View>

        <View className="mb-2 flex-row">
          {DAYS.map((day) => (
            <View key={day} className="flex-1 items-center py-2">
              <Text className="text-xs font-semibold" style={{ color: colors.textMuted }}>
                {day}
              </Text>
            </View>
          ))}
        </View>

        <View className="flex-row flex-wrap">
          {days.map((day, index) => (
            <View key={index} className="w-[14.28%] items-center py-1">
              {day !== null ? (
                <Pressable
                  onPress={() => handleDateSelect(day)}
                  disabled={isDateDisabled(day)}
                  className="h-10 w-10 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: isSelected(day)
                      ? colors.primary
                      : isToday(day)
                        ? colors.primaryLight
                        : 'transparent',
                  }}>
                  <Text
                    className="text-sm font-medium"
                    style={{
                      color: isDateDisabled(day)
                        ? colors.textMuted
                        : isSelected(day)
                          ? '#ffffff'
                          : isToday(day)
                            ? colors.primary
                            : colors.textSecondary,
                    }}>
                    {day}
                  </Text>
                </Pressable>
              ) : (
                <View className="h-10 w-10" />
              )}
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderTimePicker = () => {
    const hours = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    const minutes = [0, 15, 30, 45];

    return (
      <View>
        {selectedDate && (
          <View
            className="mb-6 items-center rounded-xl py-3"
            style={{ backgroundColor: colors.primaryLight }}>
            <Text className="text-sm" style={{ color: colors.primary }}>
              {selectedDate.toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
          </View>
        )}

        <View className="mb-4">
          <Text className="mb-3 text-sm font-semibold" style={{ color: colors.textMuted }}>
            SELECT TIME
          </Text>

          <View className="mb-4">
            <Text className="mb-2 text-xs" style={{ color: colors.textMuted }}>
              Hour
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View className="flex-row gap-2">
                {hours.map((hour) => (
                  <Pressable
                    key={hour}
                    onPress={() => setSelectedHour(hour)}
                    className="h-12 w-12 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor:
                        selectedHour === hour ? colors.primary : colors.surfaceSecondary,
                    }}>
                    <Text
                      className="text-lg font-semibold"
                      style={{ color: selectedHour === hour ? '#ffffff' : colors.textSecondary }}>
                      {hour}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>

          <View className="mb-4">
            <Text className="mb-2 text-xs" style={{ color: colors.textMuted }}>
              Minute
            </Text>
            <View className="flex-row gap-2">
              {minutes.map((minute) => (
                <Pressable
                  key={minute}
                  onPress={() => setSelectedMinute(minute)}
                  className="h-12 w-16 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor:
                      selectedMinute === minute ? colors.primary : colors.surfaceSecondary,
                  }}>
                  <Text
                    className="text-lg font-semibold"
                    style={{ color: selectedMinute === minute ? '#ffffff' : colors.textSecondary }}>
                    :{minute.toString().padStart(2, '0')}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View>
            <Text className="mb-2 text-xs" style={{ color: colors.textMuted }}>
              Period
            </Text>
            <View className="flex-row gap-2">
              {(['AM', 'PM'] as const).map((period) => (
                <Pressable
                  key={period}
                  onPress={() => setSelectedPeriod(period)}
                  className="h-12 flex-1 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor:
                      selectedPeriod === period ? colors.primary : colors.surfaceSecondary,
                  }}>
                  <Text
                    className="text-lg font-bold"
                    style={{ color: selectedPeriod === period ? '#ffffff' : colors.textSecondary }}>
                    {period}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        <View
          className="items-center rounded-xl py-4"
          style={{ backgroundColor: colors.surfaceSecondary }}>
          <Text className="text-3xl font-bold" style={{ color: colors.textPrimary }}>
            {selectedHour}:{selectedMinute.toString().padStart(2, '0')} {selectedPeriod}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <View className="max-h-[85%] rounded-t-3xl" style={{ backgroundColor: colors.surface }}>
          {/* Header */}
          <View
            className="flex-row items-center justify-between px-5 py-4"
            style={{ borderBottomWidth: 1, borderBottomColor: colors.separator }}>
            <View>
              <Text className="text-xl font-bold" style={{ color: colors.textPrimary }}>
                {title}
              </Text>
              {subtitle && (
                <Text className="mt-0.5 text-sm" style={{ color: colors.textSecondary }}>
                  {subtitle}
                </Text>
              )}
            </View>
            <Pressable
              onPress={onClose}
              className="rounded-full p-2"
              style={{ backgroundColor: colors.surfaceSecondary }}>
              <X size={20} color={colors.icon} />
            </Pressable>
          </View>

          {/* Step Indicator */}
          <View
            className="flex-row"
            style={{ borderBottomWidth: 1, borderBottomColor: colors.separator }}>
            <Pressable
              onPress={() => setStep('date')}
              className="flex-1 flex-row items-center justify-center gap-2 py-4"
              style={{
                borderBottomWidth: step === 'date' ? 2 : 0,
                borderBottomColor: colors.primary,
              }}>
              <Calendar size={18} color={step === 'date' ? colors.primary : colors.textMuted} />
              <Text
                className="font-semibold"
                style={{ color: step === 'date' ? colors.primary : colors.textMuted }}>
                Date
              </Text>
            </Pressable>
            <Pressable
              onPress={() => selectedDate && setStep('time')}
              disabled={!selectedDate}
              className="flex-1 flex-row items-center justify-center gap-2 py-4"
              style={{
                borderBottomWidth: step === 'time' ? 2 : 0,
                borderBottomColor: colors.primary,
              }}>
              <Clock size={18} color={step === 'time' ? colors.primary : colors.textMuted} />
              <Text
                className="font-semibold"
                style={{ color: step === 'time' ? colors.primary : colors.textMuted }}>
                Time
              </Text>
            </Pressable>
          </View>

          {/* Content */}
          <ScrollView className="px-5 py-4">
            {step === 'date' ? renderCalendar() : renderTimePicker()}
          </ScrollView>

          {/* Footer */}
          <View
            className="flex-row gap-3 px-5 py-4"
            style={{ borderTopWidth: 1, borderTopColor: colors.separator }}>
            {step === 'date' ? (
              <>
                <Pressable
                  onPress={onClose}
                  className="flex-1 rounded-xl py-3"
                  style={{ borderWidth: 1, borderColor: colors.cardBorder }}>
                  <Text
                    className="text-center font-semibold"
                    style={{ color: colors.textSecondary }}>
                    Cancel
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => selectedDate && setStep('time')}
                  disabled={!selectedDate}
                  className="flex-1 rounded-xl py-3"
                  style={{
                    backgroundColor: selectedDate ? colors.primary : colors.surfaceSecondary,
                  }}>
                  <Text
                    className="text-center font-semibold"
                    style={{ color: selectedDate ? '#ffffff' : colors.textMuted }}>
                    Next
                  </Text>
                </Pressable>
              </>
            ) : (
              <>
                <Pressable
                  onPress={() => setStep('date')}
                  className="flex-1 rounded-xl py-3"
                  style={{ borderWidth: 1, borderColor: colors.cardBorder }}>
                  <Text
                    className="text-center font-semibold"
                    style={{ color: colors.textSecondary }}>
                    Back
                  </Text>
                </Pressable>
                <Pressable
                  onPress={handleConfirm}
                  className="flex-1 rounded-xl py-3"
                  style={{ backgroundColor: colors.primary }}>
                  <Text className="text-center font-semibold text-white">Confirm</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
