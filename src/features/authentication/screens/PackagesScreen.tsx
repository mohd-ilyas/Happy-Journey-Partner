import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

const BLACK = '#000000';
const WHITE = '#FFFFFF';
const MUTED = '#777777';
const ADD_GREEN = '#16A34A';
const CHEVRON_BLUE = '#1686F8';

export interface PackageItem {
  id: string;
  title: string;
  description: string;
  price: string;
}

// Temporary static sample data — replace with CS Admin API response when connected
export const DEFAULT_PACKAGES: PackageItem[] = [
  {
    id: 'pkg-1',
    title: 'Hampi one day Tour',
    description:
      'Full-day sightseeing covering Virupaksha Temple, Vittala Temple, and Hampi Bazaar.',
    price: '2500',
  },
];

interface PackagesScreenProps {
  initialPackages?: PackageItem[];
  onBack?: () => void;
  onChange?: (packages: PackageItem[]) => void;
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

const PlusIcon: React.FC<{ color: string }> = ({ color }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 5v14M5 12h14"
      stroke={color}
      strokeWidth={2.6}
      strokeLinecap="round"
    />
  </Svg>
);

const ChevronIcon: React.FC<{ color: string; expanded: boolean }> = ({
  color,
  expanded,
}) => (
  <Svg
    width={20}
    height={20}
    viewBox="0 0 24 24"
    fill="none"
    style={expanded ? { transform: [{ rotate: '180deg' }] } : undefined}
  >
    <Path
      d="M6 9l6 6 6-6"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const PackagesScreen: React.FC<PackagesScreenProps> = ({
  initialPackages = DEFAULT_PACKAGES,
  onBack,
  onChange,
}) => {
  const [packages, setPackages] = useState<PackageItem[]>(initialPackages);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Add Package modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPrice('');
  };

  const handleSavePackage = () => {
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedPrice = price.trim();

    if (!trimmedTitle) {
      Alert.alert('Missing Title', 'Please enter a package name.');
      return;
    }
    if (!trimmedPrice) {
      Alert.alert('Missing Price', 'Please enter a package price.');
      return;
    }

    const newPackage: PackageItem = {
      id: `pkg-${Date.now()}`,
      title: trimmedTitle,
      description: trimmedDescription || 'No description provided.',
      price: trimmedPrice,
    };

    const updated = [...packages, newPackage];
    setPackages(updated);
    onChange?.(updated);
    resetForm();
    setShowAddModal(false);
  };

  const handleDeletePackage = (pkg: PackageItem) => {
    const performDelete = () => {
      const updated = packages.filter((item) => item.id !== pkg.id);
      setPackages(updated);
      onChange?.(updated);
      if (expandedId === pkg.id) setExpandedId(null);
    };

    if (Platform.OS === 'web') {
      performDelete();
      return;
    }

    Alert.alert(
      'Delete Package',
      `Remove "${pkg.title}" from your packages?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: performDelete },
      ],
    );
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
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

        <Text style={styles.headerTitle}>Packages</Text>

        <Pressable
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.opacityPressed,
          ]}
          onPress={() => {
            resetForm();
            setShowAddModal(true);
          }}
          accessibilityRole="button"
          accessibilityLabel="Add package"
        >
          <PlusIcon color={WHITE} />
        </Pressable>
      </View>

      {/* Packages List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {packages.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No Packages Added</Text>
            <Text style={styles.emptySubtext}>
              Tap the green + button above to add your available packages.
            </Text>
          </View>
        ) : (
          packages.map((pkg, index) => {
            const isExpanded = expandedId === pkg.id;
            const serial = String(index + 1).padStart(2, '0');

            return (
              <View key={pkg.id} style={styles.packageCard}>
                <View style={styles.packageRow}>
                  <Text style={styles.serialText}>{serial}</Text>

                  <Pressable
                    style={styles.titleArea}
                    onPress={() => toggleExpand(pkg.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Toggle details for ${pkg.title}`}
                  >
                    <Text style={styles.packageTitle} numberOfLines={1}>
                      {pkg.title}
                    </Text>
                  </Pressable>

                  <Pressable
                    style={({ pressed }) => [
                      styles.chevronButton,
                      pressed && styles.pressed,
                    ]}
                    onPress={() => toggleExpand(pkg.id)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      isExpanded ? 'Collapse package' : 'Expand package'
                    }
                  >
                    <ChevronIcon color={CHEVRON_BLUE} expanded={isExpanded} />
                  </Pressable>

                  <Pressable
                    style={({ pressed }) => [
                      styles.deleteButton,
                      pressed && styles.opacityPressed,
                    ]}
                    onPress={() => handleDeletePackage(pkg)}
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${pkg.title}`}
                  >
                    <Text style={styles.deleteText}>Delete</Text>
                  </Pressable>
                </View>

                {isExpanded ? (
                  <View style={styles.detailsArea}>
                    <Text style={styles.detailLabel}>Description</Text>
                    <Text style={styles.detailText}>{pkg.description}</Text>

                    <Text style={[styles.detailLabel, styles.priceLabel]}>
                      Price
                    </Text>
                    <Text style={styles.priceValue}>{'\u20B9'} {pkg.price}</Text>
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Footer */}
      <Text style={styles.footer}>
        {'\u00A9'} All Rights Reserved by EvoRES Technology LLP
      </Text>

      {/* Add Package Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAddModal(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable
            style={styles.modalOverlayTap}
            onPress={() => setShowAddModal(false)}
          />
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Add Package</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Text</Text>
              <TextInput
                style={styles.inputBox}
                value={title}
                onChangeText={setTitle}
                placeholder="Enter package name"
                placeholderTextColor={MUTED}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                style={[styles.inputBox, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Enter package description"
                placeholderTextColor={MUTED}
                multiline
                textAlignVertical="top"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Price</Text>
              <TextInput
                style={styles.inputBox}
                value={price}
                onChangeText={(val) => setPrice(val.replace(/[^\d.]/g, ''))}
                placeholder="Enter price (e.g. 2500)"
                placeholderTextColor={MUTED}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.modalActions}>
              <Pressable
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.pressed,
                ]}
                onPress={() => setShowAddModal(false)}
                accessibilityRole="button"
              >
                <Text style={styles.cancelButtonText}>CANCEL</Text>
              </Pressable>

              <Pressable
                style={({ pressed }) => [
                  styles.saveButton,
                  pressed && styles.opacityPressed,
                ]}
                onPress={handleSavePackage}
                accessibilityRole="button"
              >
                <Text style={styles.saveButtonText}>SAVE</Text>
              </Pressable>
            </View>
          </View>
        </KeyboardAvoidingView>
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
  addButton: {
    width: 44,
    height: 38,
    borderRadius: 19,
    backgroundColor: ADD_GREEN,
    borderWidth: 2,
    borderColor: BLACK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingTop: 4,
    paddingBottom: 20,
  },
  packageCard: {
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    marginBottom: 12,
  },
  packageRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  serialText: {
    fontSize: 13,
    fontWeight: '800',
    color: BLACK,
    marginRight: 10,
  },
  titleArea: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 10,
  },
  packageTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: BLACK,
  },
  chevronButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  deleteButton: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  deleteText: {
    fontSize: 12,
    fontWeight: '800',
    color: BLACK,
  },
  detailsArea: {
    borderTopWidth: 1.5,
    borderTopColor: BLACK,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#F8F8F8',
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: MUTED,
    marginBottom: 3,
  },
  detailText: {
    fontSize: 12,
    lineHeight: 17,
    color: BLACK,
    fontWeight: '600',
  },
  priceLabel: {
    marginTop: 10,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '800',
    color: BLACK,
  },
  emptyCard: {
    borderWidth: 2,
    borderColor: BLACK,
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: BLACK,
    marginBottom: 6,
  },
  emptySubtext: {
    fontSize: 12,
    color: MUTED,
    textAlign: 'center',
    lineHeight: 17,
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
    paddingHorizontal: 20,
  },
  modalOverlayTap: {
    ...StyleSheet.absoluteFillObject,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: WHITE,
    borderWidth: 2,
    borderColor: BLACK,
    padding: 16,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: BLACK,
    textAlign: 'center',
    marginBottom: 14,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: BLACK,
    marginBottom: 5,
  },
  inputBox: {
    height: 42,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    paddingHorizontal: 10,
    fontSize: 13,
    fontWeight: '600',
    color: BLACK,
  },
  textArea: {
    height: 78,
    paddingTop: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  cancelButton: {
    flex: 1,
    height: 40,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 11,
    fontWeight: '800',
    color: BLACK,
    letterSpacing: 0.8,
  },
  saveButton: {
    flex: 1,
    height: 40,
    backgroundColor: BLACK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonText: {
    fontSize: 11,
    fontWeight: '800',
    color: WHITE,
    letterSpacing: 0.8,
  },
});

export default PackagesScreen;
