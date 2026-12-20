import React from 'react';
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

const MENU_ITEMS = [
  'Personal KYC',
  'Services',
  'Packages & Pricing',
] as const;

type KycServiceItem = (typeof MENU_ITEMS)[number];

interface KycServicesScreenProps {
  onBack?: () => void;
  onSelect?: (item: KycServiceItem) => void;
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

const KycServicesScreen: React.FC<KycServicesScreenProps> = ({
  onBack,
  onSelect,
}) => {
  const handlePress = (item: KycServiceItem) => {
    if (onSelect) {
      onSelect(item);
      return;
    }
    Alert.alert(item, `Connect "${item}" to its screen when ready.`);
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

        <Text style={styles.headerTitle}>KYC &amp; Services</Text>

        <View style={styles.headerSpacer} />
      </View>

      {/* Menu Buttons */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {MENU_ITEMS.map((item) => (
          <Pressable
            key={item}
            style={({ pressed }) => [styles.menuButton, pressed && styles.pressed]}
            onPress={() => handlePress(item)}
            accessibilityRole="button"
            accessibilityLabel={item}
          >
            <Text style={styles.menuButtonText}>{item}</Text>
          </Pressable>
        ))}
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
    marginBottom: 20,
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
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingTop: 4,
    paddingBottom: 16,
  },
  menuButton: {
    height: 54,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  menuButtonText: {
    fontSize: 15,
    fontWeight: '800',
    color: BLACK,
    textAlign: 'center',
  },
  pressed: {
    backgroundColor: '#E5E5E5',
  },
  footer: {
    paddingVertical: 10,
    textAlign: 'center',
    fontSize: 10,
    lineHeight: 13,
    color: BLACK,
  },
});

export default KycServicesScreen;
