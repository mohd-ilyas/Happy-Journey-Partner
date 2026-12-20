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

type TabKey = 'home' | 'history' | 'profile';

const BLACK = '#000000';
const WHITE = '#FFFFFF';
const ACTIVE_BLUE = '#1686F8';
const MUTED = '#555555';

export interface TravelProfile {
  travelId: string;
  travelsName: string;
  city: string;
  location: string;
  joinedOn: string;
  rating: number | string;
  ratingCount: number;
}

// Temporary static sample data — replace with CS Admin API response when connected
export const DEFAULT_TRAVEL_PROFILE: TravelProfile = {
  travelId: 'TRV-1024',
  travelsName: 'Happy Travel Services',
  city: 'Vijayawada',
  location: 'Benz Circle',
  joinedOn: '12 Jan 2026',
  rating: '4.5',
  ratingCount: 405,
};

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

interface ProfileScreenProps {
  profile?: Partial<TravelProfile>;
  onNavigateHome?: () => void;
  onNavigateHistory?: () => void;
  onNavigateMenu?: (item: string) => void;
  onLogout?: () => void;
}

const PRIMARY_MENU = ['Wallet', 'History', 'KYC & Services'] as const;

const SECONDARY_MENU = [
  'Customer Support',
  'Help',
  'Announcements',
  'Settings',
  'Terms & Conditions',
  'About',
] as const;

const ProfileScreen: React.FC<ProfileScreenProps> = ({
  profile,
  onNavigateHome,
  onNavigateHistory,
  onNavigateMenu,
  onLogout,
}) => {
  const displayProfile: TravelProfile = {
    travelId: profile?.travelId || DEFAULT_TRAVEL_PROFILE.travelId,
    travelsName: profile?.travelsName || DEFAULT_TRAVEL_PROFILE.travelsName,
    city: profile?.city || DEFAULT_TRAVEL_PROFILE.city,
    location: profile?.location || DEFAULT_TRAVEL_PROFILE.location,
    joinedOn: profile?.joinedOn || DEFAULT_TRAVEL_PROFILE.joinedOn,
    rating: profile?.rating ?? DEFAULT_TRAVEL_PROFILE.rating,
    ratingCount: profile?.ratingCount ?? DEFAULT_TRAVEL_PROFILE.ratingCount,
  };

  const handleMenuPress = (item: string) => {
    if (item === 'History' && onNavigateHistory) {
      onNavigateHistory();
      return;
    }
    if (onNavigateMenu) {
      onNavigateMenu(item);
      return;
    }
    Alert.alert(item, `Connect "${item}" to its screen when ready.`);
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    Alert.alert('Logout', 'Connect this button to sign out and return to Login.');
  };

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Static Profile Info Card (Read-only display, backend-ready for CS Admin) */}
        <View
          style={styles.profileCard}
          accessibilityLabel={`Travel Profile: ${displayProfile.travelsName}, ID ${displayProfile.travelId}`}
        >
          <View style={styles.profileIcon}>
            <Svg width={48} height={64} viewBox="0 0 24 32" fill="none">
              <Path
                d="M12 12a4.2 4.2 0 1 0 0-8.4A4.2 4.2 0 0 0 12 12ZM4 29v-5a8 8 0 0 1 16 0v5H4Z"
                stroke={BLACK}
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>

          <View style={styles.profileDetails}>
            <Text style={styles.travelIdText} numberOfLines={1}>
              {displayProfile.travelId}
            </Text>
            <Text style={styles.travelsNameText} numberOfLines={1}>
              {displayProfile.travelsName}
            </Text>
            <Text style={styles.locationText} numberOfLines={1}>
              {displayProfile.city}  •  {displayProfile.location}
            </Text>
            <Text style={styles.joinedText} numberOfLines={1}>
              Joined on {displayProfile.joinedOn}
            </Text>
            <Text style={styles.ratingText}>
              {displayProfile.rating} {'\u2606'}   By {displayProfile.ratingCount}{' '}
              {'\uD83D\uDC64'}
            </Text>
          </View>
        </View>

        {/* Primary Menu Group */}
        <View style={styles.menuGroup}>
          {PRIMARY_MENU.map((item) => (
            <Pressable
              key={item}
              style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
              onPress={() => handleMenuPress(item)}
              accessibilityRole="button"
              accessibilityLabel={item}
            >
              <Text style={styles.menuText}>{item}</Text>
            </Pressable>
          ))}
        </View>

        {/* Secondary Menu Group */}
        <View style={styles.menuGroup}>
          {SECONDARY_MENU.map((item) => (
            <Pressable
              key={item}
              style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
              onPress={() => handleMenuPress(item)}
              accessibilityRole="button"
              accessibilityLabel={item}
            >
              <Text style={styles.menuText}>{item}</Text>
            </Pressable>
          ))}
        </View>

        {/* Logout */}
        <Pressable
          style={({ pressed }) => [styles.menuItem, pressed && styles.pressed]}
          onPress={handleLogout}
          accessibilityRole="button"
          accessibilityLabel="Logout"
        >
          <Text style={styles.menuText}>Logout</Text>
        </Pressable>
      </ScrollView>

      {/* Bottom Navigation & Footer */}
      <View style={styles.bottomArea}>
        <View style={styles.bottomNav}>
          <Pressable
            style={styles.navItem}
            onPress={() => onNavigateHome?.()}
            accessibilityRole="button"
            accessibilityLabel="Home"
            accessibilityState={{ selected: false }}
          >
            <BottomIcon type="home" active={false} inactiveColor={BLACK} />
          </Pressable>

          <Pressable
            style={styles.navItem}
            onPress={() => onNavigateHistory?.()}
            accessibilityRole="button"
            accessibilityLabel="History"
            accessibilityState={{ selected: false }}
          >
            <BottomIcon type="history" active={false} inactiveColor={BLACK} />
          </Pressable>

          <Pressable
            style={styles.navItem}
            accessibilityRole="button"
            accessibilityLabel="Profile"
            accessibilityState={{ selected: true }}
          >
            <BottomIcon type="profile" active={true} inactiveColor={BLACK} />
          </Pressable>
        </View>

        <Text style={styles.footer}>
          {'\u00A9'} All Rights Reserved by EvoRES Technology LLP
        </Text>
      </View>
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
  content: {
    flexGrow: 1,
    paddingTop: 20,
    paddingBottom: 12,
  },
  profileCard: {
    minHeight: 136,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 16,
  },
  profileIcon: {
    width: 78,
    height: 104,
    borderWidth: 2,
    borderColor: BLACK,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  profileDetails: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  travelIdText: {
    fontSize: 12,
    fontWeight: '800',
    color: MUTED,
    letterSpacing: 0.6,
    marginBottom: 2,
  },
  travelsNameText: {
    fontSize: 17,
    fontWeight: '800',
    color: BLACK,
    textAlign: 'center',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    fontWeight: '700',
    color: BLACK,
    textAlign: 'center',
    marginBottom: 2,
  },
  joinedText: {
    fontSize: 11,
    fontWeight: '600',
    color: MUTED,
    textAlign: 'center',
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '800',
    color: BLACK,
    textAlign: 'center',
  },
  menuGroup: {
    marginBottom: 18,
  },
  menuItem: {
    height: 50,
    borderWidth: 2,
    borderColor: BLACK,
    backgroundColor: WHITE,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  menuText: {
    fontSize: 15,
    fontWeight: '800',
    color: BLACK,
  },
  pressed: {
    backgroundColor: '#E5E5E5',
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
});

export default ProfileScreen;
