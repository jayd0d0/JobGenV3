import React, { useState, useContext } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { ProfileContext } from '../context/ProfileContext';
import { useTheme } from '../components/ThemeProvider';
import { Plus, Trash } from 'lucide-react-native';

// Define types for your data structures
interface Education {
  school: string;
  degree: string;
}

interface Experience {
  company: string;
  role: string;
}

export default function EditProfile() {
  const { profileData, refreshProfile } = useContext(ProfileContext);
  const { isDark, colors } = useTheme();

  // --- Initial values from profileData ---
  const [jobTitle, setJobTitle] = useState(profileData?.work_preferences?.job_title || '');
  const [skills, setSkills] = useState<string[]>(
    (profileData?.skills || []).map((s: any) => s.name)
  );
  const [education, setEducation] = useState<Education[]>(profileData?.education || []);
  const [experience, setExperience] = useState<Experience[]>(profileData?.experience || []);

  const addSkill = () => {
    setSkills([...skills, '']);
  };

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_: string, i: number) => i !== index));
  };

  const updateSkill = (index: number, value: string) => {
    const newSkills = [...skills];
    newSkills[index] = value;
    setSkills(newSkills);
  };

  const addEducation = () => {
    setEducation([...education, { school: '', degree: '' }]);
  };

  const removeEducation = (index: number) => {
    setEducation(education.filter((_: Education, i: number) => i !== index));
  };

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const newEducation = [...education];
    newEducation[index][field] = value;
    setEducation(newEducation);
  };

  const addExperience = () => {
    setExperience([...experience, { company: '', role: '' }]);
  };

  const removeExperience = (index: number) => {
    setExperience(experience.filter((_: Experience, i: number) => i !== index));
  };

  const updateExperience = (index: number, field: keyof Experience, value: string) => {
    const newExperience = [...experience];
    newExperience[index][field] = value;
    setExperience(newExperience);
  };

  // Used to save profile, but currently no API
  const handleSave = () => {
    Alert.alert('Profile Updated', 'Changes are saved locally (no API yet).');
    refreshProfile?.();
  };

  const inputStyle = {
    borderRadius: 8,
    borderWidth: 1,
    borderColor: isDark ? colors.separator : '#d1d5db',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: isDark ? colors.surfaceSecondary : '#ffffff',
    color: colors.textPrimary,
  };

  const cardStyle = {
    borderRadius: 16,
    backgroundColor: colors.card,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: isDark ? 0.3 : 0.1,
    shadowRadius: 4,
    elevation: 2,
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingBottom: 20 }}
      showsVerticalScrollIndicator={false}>
      {/* Job Title Card */}
      <View style={[cardStyle, { margin: 16 }]}>
        <Text
          style={{ marginBottom: 8, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
          Job Title
        </Text>
        <Text style={{ marginBottom: 4, fontSize: 12, color: colors.textMuted }}>
          Enter your desired job title
        </Text>
        <TextInput
          style={inputStyle}
          placeholder="e.g., Software Engineer"
          placeholderTextColor={colors.textMuted}
          value={jobTitle}
          onChangeText={setJobTitle}
        />
      </View>

      {/* Skills Card */}
      <View style={[cardStyle, { marginHorizontal: 16, marginBottom: 16 }]}>
        <Text
          style={{ marginBottom: 8, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
          Skills
        </Text>
        <Text style={{ marginBottom: 8, fontSize: 12, color: colors.textMuted }}>
          Add your professional skills
        </Text>
        {skills.map((skill: string, index: number) => (
          <View key={index} style={{ marginBottom: 8, flexDirection: 'row', alignItems: 'center' }}>
            <TextInput
              style={[inputStyle, { flex: 1 }]}
              placeholder="e.g., React, Python, Data Analysis"
              placeholderTextColor={colors.textMuted}
              value={skill}
              onChangeText={(text) => updateSkill(index, text)}
            />
            <TouchableOpacity
              onPress={() => removeSkill(index)}
              style={{ marginLeft: 8, padding: 8 }}>
              <Trash size={20} color={colors.error} />
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity
          onPress={addSkill}
          style={{
            marginTop: 8,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.primary,
            backgroundColor: isDark ? colors.primaryLight : '#eff6ff',
            paddingVertical: 10,
          }}>
          <Plus size={18} color={colors.primary} />
          <Text style={{ marginLeft: 8, fontWeight: '500', color: colors.primary }}>Add Skill</Text>
        </TouchableOpacity>
      </View>

      {/* Education Card */}
      <View style={[cardStyle, { marginHorizontal: 16, marginBottom: 16 }]}>
        <Text
          style={{ marginBottom: 8, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
          Education
        </Text>
        <Text style={{ marginBottom: 8, fontSize: 12, color: colors.textMuted }}>
          Add your educational background
        </Text>
        {education.map((edu: Education, index: number) => (
          <View
            key={index}
            style={{
              marginBottom: 12,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: isDark ? colors.separator : '#e5e7eb',
              backgroundColor: colors.surfaceSecondary,
              padding: 12,
            }}>
            <TextInput
              style={[inputStyle, { marginBottom: 8 }]}
              placeholder="School or University"
              placeholderTextColor={colors.textMuted}
              value={edu.school}
              onChangeText={(text) => updateEducation(index, 'school', text)}
            />
            <TextInput
              style={[inputStyle, { marginBottom: 8 }]}
              placeholder="Degree or Program"
              placeholderTextColor={colors.textMuted}
              value={edu.degree}
              onChangeText={(text) => updateEducation(index, 'degree', text)}
            />
            <TouchableOpacity
              onPress={() => removeEducation(index)}
              style={{ alignItems: 'flex-end' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Trash size={16} color={colors.error} />
                <Text style={{ marginLeft: 4, fontSize: 14, color: colors.error }}>Remove</Text>
              </View>
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity
          onPress={addEducation}
          style={{
            marginTop: 8,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.primary,
            backgroundColor: isDark ? colors.primaryLight : '#eff6ff',
            paddingVertical: 10,
          }}>
          <Plus size={18} color={colors.primary} />
          <Text style={{ marginLeft: 8, fontWeight: '500', color: colors.primary }}>
            Add Education
          </Text>
        </TouchableOpacity>
      </View>

      {/* Experience Card */}
      <View style={[cardStyle, { marginHorizontal: 16, marginBottom: 16 }]}>
        <Text
          style={{ marginBottom: 8, fontSize: 16, fontWeight: '600', color: colors.textPrimary }}>
          Experience
        </Text>
        <Text style={{ marginBottom: 8, fontSize: 12, color: colors.textMuted }}>
          Add your work experience
        </Text>
        {experience.map((exp: Experience, index: number) => (
          <View
            key={index}
            style={{
              marginBottom: 12,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: isDark ? colors.separator : '#e5e7eb',
              backgroundColor: colors.surfaceSecondary,
              padding: 12,
            }}>
            <TextInput
              style={[inputStyle, { marginBottom: 8 }]}
              placeholder="Company Name"
              placeholderTextColor={colors.textMuted}
              value={exp.company}
              onChangeText={(text) => updateExperience(index, 'company', text)}
            />
            <TextInput
              style={[inputStyle, { marginBottom: 8 }]}
              placeholder="Job Title or Role"
              placeholderTextColor={colors.textMuted}
              value={exp.role}
              onChangeText={(text) => updateExperience(index, 'role', text)}
            />
            <TouchableOpacity
              onPress={() => removeExperience(index)}
              style={{ alignItems: 'flex-end' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Trash size={16} color={colors.error} />
                <Text style={{ marginLeft: 4, fontSize: 14, color: colors.error }}>Remove</Text>
              </View>
            </TouchableOpacity>
          </View>
        ))}
        <TouchableOpacity
          onPress={addExperience}
          style={{
            marginTop: 8,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.primary,
            backgroundColor: isDark ? colors.primaryLight : '#eff6ff',
            paddingVertical: 10,
          }}>
          <Plus size={18} color={colors.primary} />
          <Text style={{ marginLeft: 8, fontWeight: '500', color: colors.primary }}>
            Add Experience
          </Text>
        </TouchableOpacity>
      </View>

      {/* Save Button */}
      <View style={{ marginHorizontal: 16, marginBottom: 24 }}>
        <TouchableOpacity
          onPress={handleSave}
          style={{
            width: '100%',
            alignItems: 'center',
            borderRadius: 12,
            backgroundColor: colors.primary,
            paddingVertical: 14,
            shadowColor: '#000',
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 2,
          }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: '#ffffff' }}>Save Changes</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
