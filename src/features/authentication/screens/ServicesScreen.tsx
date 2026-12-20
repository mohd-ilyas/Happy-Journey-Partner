import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

const BLACK = '#000000';
const WHITE = '#FFFFFF';

const LOCAL_SERVICES = [
  { key: 'personal', label: 'Personal' },
  { key: 'weddings', label: 'Weddings' },
  { key: 'office_purpose', label: 'Office Purpose' },
] as const;

const LONG_DISTANCE_SERVICES = [
  { key: 'round_trips', label: 'Round Trips' },
  { key: 'one_way_trips', label: 'One Way Trips' },
] as const;

export type ServiceKey =
  | (typeof LOCAL_SERVICES)[number]['key']
  | (typeof LONG_DISTANCE_SERVICES)[number]['key'];

interface ServicesScreenProps {
  initialSelected?: ServiceKey[];
  onBack?: () => void;
  onSave?: (selected: ServiceKey[]) => void;
}

const BackArrowIcon: React.FC<{ color: string }> = ({ color }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M15 5l-7 7 7 7V5Z"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
    />
  </Svg>
);

const CheckIcon: React.FC<{ color: string }> = ({ color }) => (
  <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12.5l4.5 4.5L19 7.5"
      stroke={color}
      strokeWidth={2.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const ServicesScreen: React.FC<ServicesScreenProps> = ({
  initialSelected = [],
  onBack,
  onSave,
}) => {
  const [selected, setSelected] = useState<ServiceKey[]>(initialSelected);

  const toggleService = (key: ServiceKey) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const handleSave = () => {
    if (onSave) {
      onSave(selected);
      return;
    }
    Alert.alert(
      'Services Saved',
      selected.length > 0
        ? `Selected: ${selected.join(', ')}`
        : 'No services selected.',
    );
  };

  const renderRow = (key: ServiceKey, label: string) => {
    const isChecked = selected.includes(key);

    return (
      <Pressable
        key={key}
        style={({ pressed }) => [styles.optionRow, pressed && styles.pressed]}
        onPress={() => toggleService(key)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isChecked }}
        accessibilityLabel={label}
      >
        <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
          {isChecked ? <CheckIcon color={WHITE} /> : null}
        </View>
        <Text style={styles.optionLabel}>{label}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.screen}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backButton, pressed && styles.rowPressed]}
          onPress={() => onBack?.()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <BackArrowIcon color={BLACK} />
        </Pressable>

        <Text style={styles.headerTitle}>Services</Text>

        <Pressable
          style={({ pressed }) => [styles.saveButton, pressed && styles.pressed]}
          onPress={handleSave}
          accessibilityRole="button"
          accessibilityLabel="Save services"
        >
          <Text style={styles.saveButtonText}>SAVE</Text>
        </Pressable>
      </View>

      {/* Service Groups */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Local</Text>
          {LOCAL_SERVICES.map((item) => renderRow(item.key, item.label))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Long Distance</Text>
          {LONG_DISTANCE_SERVICES.map((item) => renderRow(item.key, item.label))}
        </View>
      </ScrollView>

      {/* Footer */}
      <Text style={styles.footer}>
        {'\u00A9'} All Rights Reserved by EvoRES Technology LLP
      </Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: WHITE,
    paddingHorizontal: 16,
  },
  topBar: {
    minHeight: 56,
    marginTop: 8,
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 38,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: BLACK,
    letterSpacing: 0.4,
  },
  saveButton: {
    backgroundColor: BLACK,
    paddingHorizontal: 12,
    height: 32,
    justifyContent: 'center',
  },
  saveButtonText: {
    color: WHITE,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingTop: 6,
    paddingBottom: 20,
  },
  section: {
    marginBottom: 26,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: BLACK,
    marginBottom: 14,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  checkbox: {
    width: 46,
    height: 46,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 18,
  },
  checkboxChecked: {
    backgroundColor: BLACK,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: BLACK,
  },
  rowPressed: {
    backgroundColor: '#E5E5E5',
  },
  pressed: {
    opacity: 0.75,
  },
  footer: {
    paddingVertical: 10,
    textAlign: 'center',
    fontSize: 10,
    lineHeight: 13,
    color: BLACK,
  },
});

export default ServicesScreen;
