import React, { useState } from 'react';
import { Alert, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import PackagesScreen, {
  DEFAULT_PACKAGES,
  PackageItem,
} from './src/features/authentication/screens/PackagesScreen';
import LoginScreen from './src/features/authentication/screens/LoginScreen';
import HomeScreen from './src/features/authentication/screens/HomeScreen';
import ProfileScreen from './src/features/authentication/screens/ProfileScreen';
import KycServicesScreen from './src/features/authentication/screens/KycServicesScreen';
import PersonalKycScreen from './src/features/authentication/screens/PersonalKycScreen';
import VehicleServicesPricingScreen, {
  VehicleServiceConfig,
} from './src/features/authentication/screens/VehicleServicesPricingScreen';

type RouteName =
  | 'Login'
  | 'Home'
  | 'Profile'
  | 'KycServices'
  | 'PersonalKyc'
  | 'Packages'
  | 'Services';

export default function App() {
  const [route, setRoute] = useState<RouteName>('Login');
  const [initialHomeTab, setInitialHomeTab] = useState<'home' | 'history'>('home');
  const [vehicleServices, setVehicleServices] = useState<
    VehicleServiceConfig[] | undefined
  >(undefined);
  const [packages, setPackages] = useState<PackageItem[]>(DEFAULT_PACKAGES);

  const handleLoginSuccess = () => {
    setInitialHomeTab('home');
    setRoute('Home');
  };

  const handleLogout = () => {
    setRoute('Login');
  };

  const handleProfileMenu = (item: string) => {
    if (item === 'KYC & Services') {
      setRoute('KycServices');
      return;
    }
    if (item === 'History') {
      setInitialHomeTab('history');
      setRoute('Home');
      return;
    }
    Alert.alert(item, `${item} screen will be linked next.`);
  };

  const handleKycServiceSelect = (
    item: 'Personal KYC' | 'Services' | 'Packages & Pricing',
  ) => {
    if (item === 'Personal KYC') {
      setRoute('PersonalKyc');
      return;
    }
    if (item === 'Services') {
      setRoute('Services');
      return;
    }
    setRoute('Packages');
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      {route === 'Login' && (
        <LoginScreen onLoginSuccess={handleLoginSuccess} />
      )}

      {route === 'Home' && (
        <HomeScreen
          initialTab={initialHomeTab}
          onNavigateProfile={() => setRoute('Profile')}
        />
      )}

      {route === 'Profile' && (
        <ProfileScreen
          onNavigateHome={() => {
            setInitialHomeTab('home');
            setRoute('Home');
          }}
          onNavigateHistory={() => {
            setInitialHomeTab('history');
            setRoute('Home');
          }}
          onNavigateMenu={handleProfileMenu}
          onLogout={handleLogout}
        />
      )}

      {route === 'KycServices' && (
        <KycServicesScreen
          onBack={() => setRoute('Profile')}
          onSelect={handleKycServiceSelect}
        />
      )}

      {route === 'Packages' && (
        <PackagesScreen
          initialPackages={packages}
          onBack={() => setRoute('KycServices')}
          onChange={(updatedPackages) => {
            setPackages(updatedPackages);
            Alert.alert('Packages Saved', 'Your packages have been updated.');
          }}
        />
      )}

      {route === 'PersonalKyc' && (
        <PersonalKycScreen
          onBack={() => setRoute('KycServices')}
          onSave={(data) => {
            Alert.alert(
              'Saved',
              `Personal KYC updated for ${data.businessType || 'your business'}.`,
            );
          }}
        />
      )}

      {route === 'Services' && (
        <VehicleServicesPricingScreen
          initialData={vehicleServices}
          navigation={{ goBack: () => setRoute('KycServices') }}
          onSave={(data) => {
            setVehicleServices(data);
            const activeCount = data.filter((v) => v.enabled).length;
            Alert.alert(
              'Services Saved',
              `${activeCount} vehicle type(s) configured.`,
            );
            setRoute('KycServices');
          }}
        />
      )}
    </SafeAreaProvider>
  );
}
