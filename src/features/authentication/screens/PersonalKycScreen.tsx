import React, { useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

const BLACK = '#000000';
const WHITE = '#FFFFFF';
const MUTED = '#777777';

const BUSINESS_TYPES = [
  'Sole Proprietorship',
  'Limited Liability Partnership [LLP]',
  'Private Limited [PVT LTD]',
  'Others',
] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number];

export interface PersonalKycData {
  businessType: BusinessType | '';
  otherBusinessType: string;
  incorporationCertificate: string;
  businessPan: string;
  gstinNumber: string;
  gstCertificate: string;
  travelsLocation: string;
}

interface PersonalKycScreenProps {
  onBack?: () => void;
  onSave?: (data: PersonalKycData) => void;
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

const LocationPinIcon: React.FC<{ color: string }> = ({ color }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10Z"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <Circle cx={12} cy={11} r={2.2} stroke={color} strokeWidth={2} />
  </Svg>
);

const PersonalKycScreen: React.FC<PersonalKycScreenProps> = ({
  onBack,
  onSave,
}) => {
  const [isEditing, setIsEditing] = useState(true);
  const [businessType, setBusinessType] = useState<BusinessType | ''>('');
  const [otherBusinessType, setOtherBusinessType] = useState('');
  const [incorporationCertificate, setIncorporationCertificate] = useState('');
  const [businessPan, setBusinessPan] = useState('');
  const [gstinNumber, setGstinNumber] = useState('');
  const [gstCertificate, setGstCertificate] = useState('');
  const [travelsLocation, setTravelsLocation] = useState('');
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [showTypeModal, setShowTypeModal] = useState(false);

  const isSoleProprietorship = businessType === 'Sole Proprietorship';
  const isOther = businessType === 'Others';
  const showFullEntityFields =
    businessType === 'Limited Liability Partnership [LLP]' ||
    businessType === 'Private Limited [PVT LTD]' ||
    businessType === 'Others';
  const showGstFields = isSoleProprietorship || showFullEntityFields;

  const handleToggleEdit = () => {
    if (isEditing && onSave) {
      onSave({
        businessType,
        otherBusinessType: isOther ? otherBusinessType.trim() : '',
        incorporationCertificate: showFullEntityFields
          ? incorporationCertificate
          : '',
        businessPan: showFullEntityFields ? businessPan : '',
        gstinNumber: showGstFields ? gstinNumber : '',
        gstCertificate: showGstFields ? gstCertificate : '',
        travelsLocation: travelsLocation.trim(),
      });
    }
    setIsEditing((prev) => !prev);
  };

  const handleSelectBusinessType = (type: BusinessType) => {
    setBusinessType(type);
    if (type !== 'Others') {
      setOtherBusinessType('');
    }
    if (type === 'Sole Proprietorship') {
      setIncorporationCertificate('');
      setBusinessPan('');
    }
    setShowTypeModal(false);
  };

  const handlePickDocument = (field: 'incorporation' | 'gst') => {
    if (!isEditing) return;
    Alert.alert(
      'Upload Certificate',
      'Connect expo-document-picker or expo-image-picker here to select a file.',
      [
        {
          text: 'Use Sample File',
          onPress: () => {
            if (field === 'incorporation') {
              setIncorporationCertificate('incorporation_cert.pdf');
            } else {
              setGstCertificate('gst_cert.pdf');
            }
          },
        },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  };

  const handleFetchLocation = async () => {
    if (!isEditing || fetchingLocation) return;

    setFetchingLocation(true);
    try {
      const Location = require('expo-location');
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Location permission is required to fetch latitude and longitude.',
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const lat = position.coords.latitude.toFixed(6);
      const lng = position.coords.longitude.toFixed(6);
      setTravelsLocation(`${lat}, ${lng}`);
    } catch {
      Alert.alert(
        'Location Unavailable',
        'Install expo-location (`npx expo install expo-location`) to fetch live device coordinates, or use sample coordinates for testing.',
        [
          {
            text: 'Use Sample',
            onPress: () => setTravelsLocation('16.506174, 80.648015'),
          },
          { text: 'Cancel', style: 'cancel' },
        ],
      );
    } finally {
      setFetchingLocation(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          onPress={() => onBack?.()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <BackArrowIcon color={BLACK} />
        </Pressable>

        <Text style={styles.headerTitle}>Personal KYC</Text>

        <Pressable
          style={({ pressed }) => [
            styles.editButton,
            pressed && styles.opacityPressed,
          ]}
          onPress={handleToggleEdit}
          accessibilityRole="button"
          accessibilityLabel={isEditing ? 'Save KYC' : 'Edit KYC'}
        >
          <Text style={styles.editButtonText}>
            {isEditing ? 'SAVE' : 'EDIT'}
          </Text>
        </Pressable>
      </View>

      {/* Form Fields */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Business Type Dropdown */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Business Type</Text>
          <Pressable
            style={[
              styles.inputBox,
              styles.selectorBox,
              !isEditing && !businessType && styles.readOnlyBox,
            ]}
            onPress={() => {
              if (isEditing) setShowTypeModal(true);
            }}
            disabled={!isEditing}
            accessibilityRole="button"
            accessibilityLabel="Select Business Type"
          >
            <Text
              numberOfLines={1}
              style={[
                styles.valueText,
                !businessType && styles.placeholderText,
                styles.selectorText,
              ]}
            >
              {businessType || 'Select Business Type'}
            </Text>
            {isEditing ? <Text style={styles.dropdownArrow}>▼</Text> : null}
          </Pressable>
        </View>

        {/* Specify field for Others */}
        {isOther ? (
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Specify Business Type</Text>
            <TextInput
              style={[
                styles.inputBox,
                styles.textInput,
                !isEditing && styles.readOnlyBox,
              ]}
              value={otherBusinessType}
              onChangeText={setOtherBusinessType}
              placeholder="Enter your business type"
              placeholderTextColor={MUTED}
              editable={isEditing}
            />
          </View>
        ) : null}

        {/* LLP / PVT LTD / Others Fields */}
        {showFullEntityFields ? (
          <>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Incorporation Certificate</Text>
              <Pressable
                style={[
                  styles.inputBox,
                  styles.uploadBox,
                  !isEditing && !incorporationCertificate && styles.readOnlyBox,
                ]}
                onPress={() => handlePickDocument('incorporation')}
                disabled={!isEditing}
                accessibilityRole="button"
                accessibilityLabel="Upload Incorporation Certificate"
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.valueText,
                    !incorporationCertificate && styles.placeholderText,
                  ]}
                >
                  {incorporationCertificate ||
                    (isEditing ? 'Tap to upload file' : 'Not uploaded')}
                </Text>
              </Pressable>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Business PAN</Text>
              <TextInput
                style={[
                  styles.inputBox,
                  styles.textInput,
                  !isEditing && styles.readOnlyBox,
                ]}
                value={businessPan}
                onChangeText={(val) =>
                  setBusinessPan(
                    val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10),
                  )
                }
                placeholder="Enter Business PAN"
                placeholderTextColor={MUTED}
                autoCapitalize="characters"
                maxLength={10}
                editable={isEditing}
              />
            </View>
          </>
        ) : null}

        {/* GST Fields (shown for all 4 selected business types) */}
        {showGstFields ? (
          <>
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>GSTIN Number</Text>
              <TextInput
                style={[
                  styles.inputBox,
                  styles.textInput,
                  !isEditing && styles.readOnlyBox,
                ]}
                value={gstinNumber}
                onChangeText={(val) =>
                  setGstinNumber(
                    val.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15),
                  )
                }
                placeholder="Enter 15-character GSTIN"
                placeholderTextColor={MUTED}
                autoCapitalize="characters"
                maxLength={15}
                editable={isEditing}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>GST Certificate</Text>
              <Pressable
                style={[
                  styles.inputBox,
                  styles.uploadBox,
                  !isEditing && !gstCertificate && styles.readOnlyBox,
                ]}
                onPress={() => handlePickDocument('gst')}
                disabled={!isEditing}
                accessibilityRole="button"
                accessibilityLabel="Upload GST Certificate"
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.valueText,
                    !gstCertificate && styles.placeholderText,
                  ]}
                >
                  {gstCertificate ||
                    (isEditing ? 'Tap to upload file' : 'Not uploaded')}
                </Text>
              </Pressable>
            </View>
          </>
        ) : null}

        {/* Common Field: Travels Location */}
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Travels Location</Text>
          <View style={styles.locationRow}>
            <TextInput
              style={[
                styles.inputBox,
                styles.textInput,
                styles.locationInput,
                !isEditing && styles.readOnlyBox,
              ]}
              value={travelsLocation}
              onChangeText={setTravelsLocation}
              placeholder="Latitude, Longitude"
              placeholderTextColor={MUTED}
              editable={isEditing}
            />
            <Pressable
              style={({ pressed }) => [
                styles.locationButton,
                (!isEditing || fetchingLocation) && styles.readOnlyBox,
                pressed && styles.pressed,
              ]}
              onPress={handleFetchLocation}
              disabled={!isEditing || fetchingLocation}
              accessibilityRole="button"
              accessibilityLabel="Fetch current latitude and longitude"
            >
              <LocationPinIcon color={BLACK} />
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Footer */}
      <Text style={styles.footer}>
        {'\u00A9'} All Rights Reserved by EvoRES Technology LLP
      </Text>

      {/* Business Type Picker Modal */}
      <Modal
        visible={showTypeModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTypeModal(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShowTypeModal(false)}
        >
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Business Type</Text>
            {BUSINESS_TYPES.map((type) => (
              <Pressable
                key={type}
                style={[
                  styles.modalRow,
                  businessType === type && styles.modalRowActive,
                ]}
                onPress={() => handleSelectBusinessType(type)}
                accessibilityRole="button"
              >
                <Text style={styles.modalRowText}>{type}</Text>
                {businessType === type ? (
                  <Text style={styles.modalTick}>✓</Text>
                ) : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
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
  editButton: {
    backgroundColor: BLACK,
    paddingHorizontal: 12,
    height: 32,
    justifyContent: 'center',
  },
  editButtonText: {
    color: WHITE,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingTop: 4,
    paddingBottom: 20,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: BLACK,
    marginBottom: 6,
  },
  inputBox: {
    height: 46,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  selectorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorText: {
    flex: 1,
    paddingRight: 8,
  },
  uploadBox: {
    justifyContent: 'center',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  locationInput: {
    flex: 1,
  },
  locationButton: {
    width: 46,
    height: 46,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    fontSize: 13,
    fontWeight: '600',
    color: BLACK,
  },
  readOnlyBox: {
    backgroundColor: '#F8F8F8',
  },
  valueText: {
    fontSize: 13,
    fontWeight: '600',
    color: BLACK,
  },
  placeholderText: {
    color: MUTED,
  },
  dropdownArrow: {
    fontSize: 11,
    color: BLACK,
    fontWeight: '800',
  },
  pressed: {
    backgroundColor: '#E5E5E5',
  },
  opacityPressed: {
    opacity: 0.75,
  },
  footer: {
    paddingVertical: 10,
    textAlign: 'center',
    fontSize: 10,
    lineHeight: 13,
    color: BLACK,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: WHITE,
    borderWidth: 2,
    borderColor: BLACK,
    paddingVertical: 10,
  },
  modalTitle: {
    color: BLACK,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  modalRow: {
    minHeight: 44,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalRowActive: {
    backgroundColor: '#F2F2F2',
  },
  modalRowText: {
    flex: 1,
    color: BLACK,
    fontSize: 13,
    fontWeight: '700',
    paddingRight: 8,
  },
  modalTick: {
    color: BLACK,
    fontSize: 14,
    fontWeight: '800',
  },
});

export default PersonalKycScreen;
