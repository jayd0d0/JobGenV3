import { View, Text, Pressable, TextInput, ScrollView } from 'react-native';
import { useAnalytics, DATE_LISTED } from '../data/AnalyticsContext';
import { useTheme } from '../components/ThemeProvider';

/** Chip with disabled + aria */
const Chip = ({
  active,
  disabled,
  children,
  onPress,
  colors,
  isDark,
}: {
  active?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  onPress: () => void;
  colors: any;
  isDark: boolean;
}) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ disabled, selected: !!active }}
    disabled={disabled}
    onPress={onPress}
    style={{
      marginBottom: 8,
      marginRight: 8,
      borderRadius: 9999,
      borderWidth: 1,
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: active ? colors.primary : colors.card,
      borderColor: active ? colors.primary : isDark ? colors.separator : '#d1d5db',
      opacity: disabled ? 0.4 : 1,
    }}>
    <Text style={{ color: active ? '#ffffff' : colors.textSecondary }}>{children}</Text>
  </Pressable>
);

export default function Preferences() {
  const { prefs, setPrefs } = useAnalytics();
  const { isDark, colors } = useTheme();

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {/* Location -> LinkedIn "location" */}
      <View
        style={{
          margin: 16,
          borderRadius: 16,
          backgroundColor: colors.card,
          padding: 16,
          shadowColor: '#000',
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 4,
          elevation: 2,
        }}>
        <Text
          style={{ marginBottom: 8, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
          Location
        </Text>
        <Text style={{ marginBottom: 4, fontSize: 12, color: colors.textMuted }}>
          Enter country or city
        </Text>
        <TextInput
          value={prefs.location}
          onChangeText={(t) => setPrefs({ location: t })}
          placeholder="e.g., Sydney NSW or Australia"
          placeholderTextColor={colors.textMuted}
          style={{
            borderRadius: 8,
            borderWidth: 1,
            borderColor: isDark ? colors.separator : '#d1d5db',
            paddingHorizontal: 12,
            paddingVertical: 8,
            backgroundColor: isDark ? colors.surfaceSecondary : '#ffffff',
            color: colors.textPrimary,
          }}
        />
      </View>

      {/* Date listed -> LinkedIn "date_posted" (day/week/month) + "sort" */}
      <View
        style={{
          marginHorizontal: 16,
          marginBottom: 16,
          borderRadius: 16,
          backgroundColor: colors.card,
          padding: 16,
          shadowColor: '#000',
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 4,
          elevation: 2,
        }}>
        <Text
          style={{ marginBottom: 8, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
          Date listed
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {DATE_LISTED.map((opt) => (
            <Chip
              key={opt}
              active={prefs.dateListed === opt}
              onPress={() => setPrefs({ dateListed: opt })}
              colors={colors}
              isDark={isDark}>
              {opt}
            </Chip>
          ))}
        </View>
      </View>

      {/* Job title -> part of "keywords" */}
      <View
        style={{
          marginHorizontal: 16,
          marginBottom: 16,
          borderRadius: 16,
          backgroundColor: colors.card,
          padding: 16,
          shadowColor: '#000',
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 4,
          elevation: 2,
        }}>
        <Text
          style={{ marginBottom: 8, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
          Job title
        </Text>
        <TextInput
          value={prefs.jobTitle}
          onChangeText={(t) => setPrefs({ jobTitle: t })}
          placeholder="e.g., Software Engineer"
          placeholderTextColor={colors.textMuted}
          style={{
            borderRadius: 8,
            borderWidth: 1,
            borderColor: isDark ? colors.separator : '#d1d5db',
            paddingHorizontal: 12,
            paddingVertical: 8,
            backgroundColor: isDark ? colors.surfaceSecondary : '#ffffff',
            color: colors.textPrimary,
          }}
        />
      </View>

      {/* Work mode -> LinkedIn "remote" (onsite | hybrid | remote) */}
      <View
        style={{
          marginHorizontal: 16,
          marginBottom: 16,
          borderRadius: 16,
          backgroundColor: colors.card,
          padding: 16,
          shadowColor: '#000',
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 4,
          elevation: 2,
        }}>
        <Text
          style={{ marginBottom: 8, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
          Work mode
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {/* Any chip (no filter) */}
          <Chip
            active={prefs.jobMode.length === 0}
            onPress={() => setPrefs({ jobMode: [] })}
            colors={colors}
            isDark={isDark}>
            Any
          </Chip>

          {(['Remote', 'Hybrid', 'Onsite'] as const).map((m) => {
            const active = prefs.jobMode.includes(m);
            return (
              <Chip
                key={m}
                active={active}
                onPress={() => {
                  const next = active
                    ? prefs.jobMode.filter((x) => x !== m)
                    : [...prefs.jobMode, m];
                  setPrefs({ jobMode: next });
                }}
                colors={colors}
                isDark={isDark}>
                {m}
              </Chip>
            );
          })}
        </View>
      </View>

      {/* Level -> LinkedIn "experienceLevel" */}
      <View
        style={{
          marginHorizontal: 16,
          marginBottom: 24,
          borderRadius: 16,
          backgroundColor: colors.card,
          padding: 16,
          shadowColor: '#000',
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 4,
          elevation: 2,
        }}>
        <Text
          style={{ marginBottom: 8, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
          Level
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {(
            ['Any', 'Internship', 'Junior', 'Graduate', 'Senior', 'Director', 'Executive'] as const
          ).map((m) => (
            <Chip
              key={m}
              active={prefs.jobLevel === m}
              onPress={() => setPrefs({ jobLevel: m })}
              colors={colors}
              isDark={isDark}>
              {m}
            </Chip>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
