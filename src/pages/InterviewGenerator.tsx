import React, { useState, useContext, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { useTheme } from '../components/ThemeProvider';
import { MicVocal, Star, CircleQuestionMark, Copy, Check, Pencil } from 'lucide-react-native';
import * as Clipboard from 'expo-clipboard';

/** Type for saved job item */
interface JobItem {
  job_id: string;
  job_title: string;
  job_company: string;
  responsibilities: string[];
}

export default function InterviewGenerator() {
  const { jwt } = useContext(AuthContext);
  const { isDark, colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [jobDescription, setJobDescription] = useState('');
  const [pitch, setPitch] = useState('');
  const [keyPoints, setKeyPoints] = useState<string[]>([]);
  const [smartQuestions, setSmartQuestions] = useState<string[]>([]);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [editingPitch, setEditingPitch] = useState(false);
  const [editingKeyPoint, setEditingKeyPoint] = useState<number | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<number | null>(null);
  const [savedJobs, setSavedJobs] = useState<JobItem[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [jobsLoading, setJobsLoading] = useState(false);

  /** Reusable card container for content */
  const Card = ({ children }: { children: React.ReactNode }) => (
    <View
      style={{
        marginBottom: 16,
        borderRadius: 16,
        backgroundColor: colors.card,
        padding: 20,
        shadowColor: '#000',
        shadowOpacity: isDark ? 0.3 : 0.1,
        shadowRadius: 4,
        elevation: 2,
      }}>
      {children}
    </View>
  );

  // Fetch saved jobs on mount
  useEffect(() => {
    if (!jwt) return;

    const fetchSavedJobs = async () => {
      try {
        setJobsLoading(true);
        const res = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_history', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${jwt}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({}),
        });

        const data = await res.json();
        if (data.status === 'success' && data.response?.progress_data) {
          let jobsArray: JobItem[] = [];
          try {
            const rawString = `[${data.response.progress_data}]`;
            const parsedJobs = JSON.parse(rawString);
            jobsArray = parsedJobs.map((job: any) => ({
              job_id: job.job_id,
              job_title: job.job_title,
              job_company: job.job_company,
              responsibilities: job.responsibilities.split(',').map((r: string) => r.trim()),
            }));
          } catch (err) {
            console.error('Error parsing progress_data:', err);
          }
          setSavedJobs(jobsArray);
        } else {
          console.error('Failed to fetch jobs:', data);
        }
      } catch (err) {
        console.error('Error fetching jobs:', err);
      } finally {
        setJobsLoading(false);
      }
    };

    fetchSavedJobs();
  }, [jwt]);

  const handleCopy = async (text: string, section: string) => {
    await Clipboard.setStringAsync(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleGenerate = async () => {
    if (!jwt) {
      Alert.alert('Unauthorized', 'You must be logged in.');
      return;
    }

    setLoading(true);
    setPitch('');
    setKeyPoints([]);
    setSmartQuestions([]);
    setEditingPitch(false);
    setEditingKeyPoint(null);
    setEditingQuestion(null);

    try {
      const prepResponse = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_interview_prep', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwt}`,
        },
      });

      const prepData = await prepResponse.json();
      const responseData = prepData.response;

      if (!responseData || responseData.status !== '200' || !responseData.resume_extract) {
        Alert.alert('Error', prepData.message || 'Failed to fetch interview prep data.');
        setLoading(false);
        return;
      }

      const resumeExtract = responseData.resume_extract;
      const jobDescToUse = jobDescription.trim() || responseData.job_description;

      const gptPayload = {
        question: `
          You are an interview preparation assistant.
          Use the following resume ${resumeExtract} and job description ${jobDescToUse} to generate interview prep content.
          Return ONLY valid JSON using this exact structure (no explanation, no extra text):
          {
            "pitch": "A 30-second personal pitch for the interview.",
            "selling_points": ["Point 1", "Point 2", "Point 3"],
            "smart_questions": ["Question 1", "Question 2", "Question 3"]
          }
        `,
      };

      const gptResponse = await fetch('https://jobgen.ai/api/1.1/wf/jobgen_gpt_access', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwt}`,
        },
        body: JSON.stringify(gptPayload),
      });

      const gptData = await gptResponse.json();
      if (gptData.status === 'success' && gptData.response?.answer) {
        try {
          const rawAnswer = gptData.response.answer;
          const parsedAnswer = typeof rawAnswer === 'string' ? JSON.parse(rawAnswer) : rawAnswer;
          setPitch(parsedAnswer.pitch || '');
          setKeyPoints(parsedAnswer.selling_points || []);
          setSmartQuestions(parsedAnswer.smart_questions || []);
        } catch (err) {
          console.error('[Parse Error]', err);
          Alert.alert('Error', 'Could not parse AI response format.');
          return;
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const updateKeyPoint = (index: number, newText: string) => {
    const updated = [...keyPoints];
    updated[index] = newText;
    setKeyPoints(updated);
  };

  const updateQuestion = (index: number, newText: string) => {
    const updated = [...smartQuestions];
    updated[index] = newText;
    setSmartQuestions(updated);
  };

  const ActionButton = ({
    onPress,
    icon,
    label,
    isSuccess,
  }: {
    onPress: () => void;
    icon: React.ReactNode;
    label: string;
    isSuccess?: boolean;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceSecondary,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
      }}>
      {icon}
      <Text
        style={{
          marginLeft: 4,
          fontSize: 12,
          fontWeight: '600',
          color: isSuccess ? colors.success : colors.textSecondary,
        }}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 16, paddingBottom: 50 }}
      keyboardShouldPersistTaps="handled">
      {/* Job Picker */}
      <Card>
        <Text
          style={{ marginBottom: 12, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
          Select a Saved Job
        </Text>
        <TouchableOpacity
          style={{
            borderRadius: 12,
            borderWidth: 1,
            borderColor: isDark ? colors.separator : '#d1d5db',
            backgroundColor: colors.surfaceSecondary,
            paddingHorizontal: 16,
            paddingVertical: 12,
          }}
          onPress={() => setModalVisible(true)}>
          <Text style={{ color: colors.textPrimary }}>
            {selectedJob
              ? `${selectedJob.job_title} @ ${selectedJob.job_company}`
              : jobsLoading
                ? 'Loading jobs...'
                : '-- Select a job --'}
          </Text>
        </TouchableOpacity>

        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}>
          <TouchableOpacity
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}
            activeOpacity={1}
            onPress={() => setModalVisible(false)}>
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: 20,
              }}>
              <TouchableOpacity
                activeOpacity={1}
                style={{
                  backgroundColor: colors.card,
                  borderRadius: 12,
                  padding: 20,
                  maxHeight: '70%',
                  width: '100%',
                }}>
                <FlatList
                  data={savedJobs}
                  keyExtractor={(item) => item.job_id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={{
                        paddingVertical: 12,
                        borderBottomWidth: 1,
                        borderColor: colors.separator,
                      }}
                      onPress={() => {
                        setSelectedJob(item);
                        setJobDescription(item.responsibilities.join('\n'));
                        setModalVisible(false);
                      }}>
                      <Text style={{ fontWeight: '500', color: colors.textPrimary }}>
                        {item.job_title}
                      </Text>
                      <Text style={{ fontSize: 12, color: colors.textSecondary }}>
                        {item.job_company}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        <TouchableOpacity
          disabled={loading}
          onPress={handleGenerate}
          style={{
            marginTop: 16,
            width: '100%',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 12,
            paddingVertical: 12,
            backgroundColor: loading ? colors.textMuted : colors.primary,
            shadowColor: '#000',
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
          }}>
          {loading ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Text style={{ fontSize: 16, fontWeight: '600', color: '#ffffff' }}>
              Generate Pitch & Key Points
            </Text>
          )}
        </TouchableOpacity>
      </Card>

      {/* Results */}
      {!loading && (pitch || keyPoints.length > 0 || smartQuestions.length > 0) && (
        <>
          {/* Pitch */}
          {pitch && (
            <Card>
              <View
                style={{
                  marginBottom: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MicVocal size={22} color={colors.textMuted} />
                  <Text
                    style={{
                      marginLeft: 8,
                      fontSize: 18,
                      fontWeight: 'bold',
                      color: colors.textPrimary,
                    }}>
                    30-Second Pitch
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <ActionButton
                    onPress={() => setEditingPitch(!editingPitch)}
                    icon={<Pencil color={colors.textSecondary} size={16} />}
                    label={editingPitch ? 'Done' : 'Edit'}
                  />
                  <ActionButton
                    onPress={() => handleCopy(pitch, 'pitch')}
                    icon={
                      copiedSection === 'pitch' ? (
                        <Check color={colors.success} size={16} />
                      ) : (
                        <Copy color={colors.textSecondary} size={16} />
                      )
                    }
                    label={copiedSection === 'pitch' ? 'Copied' : 'Copy'}
                    isSuccess={copiedSection === 'pitch'}
                  />
                </View>
              </View>
              {editingPitch ? (
                <TextInput
                  style={{
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: isDark ? colors.separator : '#d1d5db',
                    backgroundColor: colors.surfaceSecondary,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    color: colors.textPrimary,
                  }}
                  value={pitch}
                  onChangeText={setPitch}
                  multiline
                  textAlignVertical="top"
                />
              ) : (
                <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textSecondary }}>
                  {pitch}
                </Text>
              )}
            </Card>
          )}

          {/* Key Points */}
          {keyPoints.length > 0 && (
            <Card>
              <View
                style={{
                  marginBottom: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Star size={22} color="#facc15" fill="#facc15" />
                  <Text
                    style={{
                      marginLeft: 8,
                      fontSize: 18,
                      fontWeight: 'bold',
                      color: colors.textPrimary,
                    }}>
                    Key Selling Points
                  </Text>
                </View>
                <ActionButton
                  onPress={() => handleCopy(keyPoints.join('\n\n'), 'keyPoints')}
                  icon={
                    copiedSection === 'keyPoints' ? (
                      <Check color={colors.success} size={16} />
                    ) : (
                      <Copy color={colors.textSecondary} size={16} />
                    )
                  }
                  label={copiedSection === 'keyPoints' ? 'Copied' : 'Copy'}
                  isSuccess={copiedSection === 'keyPoints'}
                />
              </View>
              {keyPoints.map((point, idx) => (
                <View key={idx} style={{ marginBottom: 12, flexDirection: 'row' }}>
                  <Text
                    style={{
                      marginRight: 8,
                      fontSize: 16,
                      fontWeight: 'bold',
                      color: colors.primary,
                    }}>
                    •
                  </Text>
                  <View style={{ flex: 1 }}>
                    {editingKeyPoint === idx ? (
                      <View>
                        <TextInput
                          style={{
                            marginBottom: 8,
                            borderRadius: 12,
                            borderWidth: 1,
                            borderColor: isDark ? colors.separator : '#d1d5db',
                            backgroundColor: colors.surfaceSecondary,
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                            color: colors.textPrimary,
                          }}
                          value={point}
                          onChangeText={(text) => updateKeyPoint(idx, text)}
                          multiline
                          textAlignVertical="top"
                        />
                        <TouchableOpacity
                          onPress={() => setEditingKeyPoint(null)}
                          style={{
                            alignSelf: 'flex-start',
                            borderRadius: 8,
                            backgroundColor: colors.primary,
                            paddingHorizontal: 12,
                            paddingVertical: 4,
                          }}>
                          <Text style={{ fontSize: 12, fontWeight: '600', color: '#ffffff' }}>
                            Done
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity onPress={() => setEditingKeyPoint(idx)}>
                        <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textSecondary }}>
                          {point}
                        </Text>
                        <Text style={{ marginTop: 4, fontSize: 12, color: colors.textMuted }}>
                          Tap to edit
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </Card>
          )}

          {/* Smart Questions */}
          {smartQuestions.length > 0 && (
            <Card>
              <View
                style={{
                  marginBottom: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <CircleQuestionMark size={22} color="#f97316" />
                  <Text
                    style={{
                      marginLeft: 8,
                      fontSize: 18,
                      fontWeight: 'bold',
                      color: colors.textPrimary,
                    }}>
                    Smart Questions
                  </Text>
                </View>
                <ActionButton
                  onPress={() => handleCopy(smartQuestions.join('\n\n'), 'smartQuestions')}
                  icon={
                    copiedSection === 'smartQuestions' ? (
                      <Check color={colors.success} size={16} />
                    ) : (
                      <Copy color={colors.textSecondary} size={16} />
                    )
                  }
                  label={copiedSection === 'smartQuestions' ? 'Copied' : 'Copy'}
                  isSuccess={copiedSection === 'smartQuestions'}
                />
              </View>
              {smartQuestions.map((q, idx) => (
                <View key={idx} style={{ marginBottom: 12, flexDirection: 'row' }}>
                  <Text
                    style={{
                      marginRight: 8,
                      fontSize: 16,
                      fontWeight: 'bold',
                      color: colors.primary,
                    }}>
                    {idx + 1}.
                  </Text>
                  <View style={{ flex: 1 }}>
                    {editingQuestion === idx ? (
                      <View>
                        <TextInput
                          style={{
                            marginBottom: 8,
                            borderRadius: 12,
                            borderWidth: 1,
                            borderColor: isDark ? colors.separator : '#d1d5db',
                            backgroundColor: colors.surfaceSecondary,
                            paddingHorizontal: 12,
                            paddingVertical: 8,
                            color: colors.textPrimary,
                          }}
                          value={q}
                          onChangeText={(text) => updateQuestion(idx, text)}
                          multiline
                          textAlignVertical="top"
                        />
                        <TouchableOpacity
                          onPress={() => setEditingQuestion(null)}
                          style={{
                            alignSelf: 'flex-start',
                            borderRadius: 8,
                            backgroundColor: colors.primary,
                            paddingHorizontal: 12,
                            paddingVertical: 4,
                          }}>
                          <Text style={{ fontSize: 12, fontWeight: '600', color: '#ffffff' }}>
                            Done
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity onPress={() => setEditingQuestion(idx)}>
                        <Text style={{ fontSize: 16, lineHeight: 24, color: colors.textSecondary }}>
                          {q}
                        </Text>
                        <Text style={{ marginTop: 4, fontSize: 12, color: colors.textMuted }}>
                          Tap to edit
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </Card>
          )}
        </>
      )}
    </ScrollView>
  );
}
