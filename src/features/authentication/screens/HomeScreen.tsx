import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

type TabKey = 'home' | 'history' | 'profile';

const BLACK = '#000000';
const WHITE = '#FFFFFF';
const ACTIVE_BLUE = '#1686F8';

const BellIcon: React.FC<{ color: string }> = ({ color }) => (
  <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9ZM13.73 21a2 2 0 0 1-3.46 0"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const BottomIcon: React.FC<{
  type: TabKey;
  active?: boolean;
  inactiveColor: string;
}> = ({ type, active = false, inactiveColor }) => {
  const color = active ? ACTIVE_BLUE : inactiveColor;

  if (type === 'home') {
    return (
      <Svg width={27} height={27} viewBox="0 0 24 24" fill="none">
        <Path d="m2 11 10-8 10 8v10h-7v-7H9v7H2V11Z" fill={color} />
        <Path d="M17 4h3v4l-3-2.4V4Z" fill={color} />
      </Svg>
    );
  }

  if (type === 'history') {
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 7v5l3 2m5-2a8 8 0 1 1-2.34-5.66M20 4v5h-5"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  return (
    <Svg width={28} height={27} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9v-2a8 8 0 0 1 16 0v2H4Z"
        stroke={color}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      {active ? <Path d="M4 19h16v2H4z" fill={color} /> : null}
    </Svg>
  );
};

interface HomeScreenProps {
  initialTab?: 'home' | 'history';
  onNavigateProfile?: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({
  initialTab = 'home',
  onNavigateProfile,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const handleTabPress = (tab: TabKey) => {
    if (tab === 'profile' && onNavigateProfile) {
      onNavigateProfile();
      return;
    }
    setActiveTab(tab);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header */}
        <View style={styles.header}>
          <View style={styles.brandArea}>
            <View style={styles.brandBox}>
              <Text style={styles.brand}>Happy{'\n'}Travel Services</Text>
            </View>
          </View>

          <Pressable
            style={styles.bellFrame}
            onPress={() => setShowNotificationsModal(true)}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
          >
            <BellIcon color={BLACK} />
            <View style={styles.bellDot} />
          </Pressable>
        </View>

        {/* Main Content Area (matches wireframe placeholder space) */}
        <View style={styles.bodyContainer}>
          {activeTab === 'history' ? (
            <View style={styles.placeholderCard}>
              <Text style={styles.placeholderTitle}>No History Yet</Text>
              <Text style={styles.placeholderSubtext}>
                Your completed travel bookings and activity will appear here.
              </Text>
            </View>
          ) : activeTab === 'profile' ? (
            <View style={styles.placeholderCard}>
              <Text style={styles.placeholderTitle}>Profile</Text>
              <Text style={styles.placeholderSubtext}>
                Wire this tab to your ProfileScreen once created.
              </Text>
            </View>
          ) : (
            <View style={styles.emptySpace} />
          )}
        </View>
      </ScrollView>

      {/* Bottom Navigation & Footer */}
      <View style={styles.bottomArea}>
        <View style={styles.bottomNav}>
          <Pressable
            style={styles.navItem}
            onPress={() => handleTabPress('home')}
            accessibilityRole="button"
            accessibilityLabel="Home"
            accessibilityState={{ selected: activeTab === 'home' }}
          >
            <BottomIcon
              type="home"
              active={activeTab === 'home'}
              inactiveColor={BLACK}
            />
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={() => handleTabPress('history')}
            accessibilityRole="button"
            accessibilityLabel="History"
            accessibilityState={{ selected: activeTab === 'history' }}
          >
            <BottomIcon
              type="history"
              active={activeTab === 'history'}
              inactiveColor={BLACK}
            />
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={() => handleTabPress('profile')}
            accessibilityRole="button"
            accessibilityLabel="Profile"
            accessibilityState={{ selected: activeTab === 'profile' }}
          >
            <BottomIcon
              type="profile"
              active={activeTab === 'profile'}
              inactiveColor={BLACK}
            />
          </Pressable>
        </View>

        <Text style={styles.footer}>
          {'\u00A9'} All Rights Reserved by EvoRES Technology LLP
        </Text>
      </View>

      {/* Notifications Modal */}
      <Modal
        visible={showNotificationsModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNotificationsModal(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setShowNotificationsModal(false)}
        >
          <View style={styles.notificationSheet}>
            <Text style={styles.notificationTitle}>Notifications</Text>
            <View style={styles.notificationItem}>
              <Text style={styles.notificationItemTitle}>
                Welcome to Happy Travel Services
              </Text>
              <Text style={styles.notificationItemBody}>
                You have no new notifications right now.
              </Text>
            </View>
            <Pressable
              style={styles.notificationCloseButton}
              onPress={() => setShowNotificationsModal(false)}
              accessibilityRole="button"
            >
              <Text style={styles.notificationCloseText}>CLOSE</Text>
            </Pressable>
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 16,
  },
  header: {
    minHeight: 56,
    marginTop: 12,
    marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  brandArea: {
    alignItems: 'center',
  },
  brandBox: {
    minWidth: 112,
    height: 46,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: BLACK,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    color: WHITE,
    fontSize: 12,
    lineHeight: 14,
    fontWeight: '800',
    textAlign: 'center',
  },
  bellFrame: {
    position: 'absolute',
    right: 0,
    width: 38,
    height: 38,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 6,
    right: 7,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: BLACK,
  },
  bodyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  emptySpace: {
    flex: 1,
  },
  placeholderCard: {
    width: '100%',
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    paddingHorizontal: 20,
    paddingVertical: 22,
    alignItems: 'center',
    gap: 8,
  },
  placeholderTitle: {
    color: BLACK,
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  placeholderSubtext: {
    color: BLACK,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    maxWidth: 250,
  },
  bottomArea: {
    paddingTop: 8,
    paddingBottom: 6,
    backgroundColor: WHITE,
  },
  bottomNav: {
    height: 48,
    borderWidth: 1.5,
    borderColor: BLACK,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navItem: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    marginTop: 8,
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
  notificationSheet: {
    width: '100%',
    maxWidth: 320,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    padding: 16,
  },
  notificationTitle: {
    color: BLACK,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
  notificationItem: {
    borderWidth: 1.5,
    borderColor: BLACK,
    padding: 12,
    marginBottom: 14,
  },
  notificationItemTitle: {
    color: BLACK,
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 4,
  },
  notificationItemBody: {
    color: BLACK,
    fontSize: 10,
    lineHeight: 15,
  },
  notificationCloseButton: {
    minHeight: 36,
    backgroundColor: BLACK,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationCloseText: {
    color: WHITE,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
});

export default HomeScreen;
