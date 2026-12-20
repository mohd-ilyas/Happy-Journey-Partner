import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

export interface PricingFields {
  enabled: boolean;
  driverPrice: string;
  vehicleRent: string;
  kmLimit: string;
  pricePerKm: string;
}

export interface VehicleServiceConfig {
  id: string;
  name: string;
  customName?: string;
  isCustom?: boolean;
  enabled: boolean;
  expanded: boolean;
  local: {
    enabled: boolean;
    expanded: boolean;
    personal: PricingFields;
    wedding: PricingFields;
    office: PricingFields;
  };
  outStation: {
    enabled: boolean;
    expanded: boolean;
    oneWay: PricingFields;
    roundTrip: PricingFields;
  };
}

const createEmptyPricing = (): PricingFields => ({
  enabled: false,
  driverPrice: '',
  vehicleRent: '',
  kmLimit: '',
  pricePerKm: '',
});

const createVehicleConfig = (
  id: string,
  name: string,
  isCustom = false
): VehicleServiceConfig => ({
  id,
  name,
  customName: '',
  isCustom,
  enabled: false,
  expanded: false,
  local: {
    enabled: false,
    expanded: false,
    personal: createEmptyPricing(),
    wedding: createEmptyPricing(),
    office: createEmptyPricing(),
  },
  outStation: {
    enabled: false,
    expanded: false,
    oneWay: createEmptyPricing(),
    roundTrip: createEmptyPricing(),
  },
});

const INITIAL_VEHICLES: VehicleServiceConfig[] = [
  createVehicleConfig('hatchback', 'HatchBack'),
  createVehicleConfig('sedan', 'Sedan'),
  createVehicleConfig('suv', 'SUV'),
  createVehicleConfig('mpv', 'MPV'),
  createVehicleConfig('caravan', 'Caravan'),
  createVehicleConfig('others', 'Others'),
];

interface Props {
  navigation?: { goBack: () => void };
  initialData?: VehicleServiceConfig[];
  onSave?: (data: VehicleServiceConfig[]) => void;
}

export default function VehicleServicesPricingScreen({
  navigation,
  initialData,
  onSave,
}: Props) {
  const [vehicles, setVehicles] = useState<VehicleServiceConfig[]>(
    initialData || INITIAL_VEHICLES
  );
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [customVehicleName, setCustomVehicleName] = useState('');

  // Toggle vehicle checkbox & auto-expand when enabled
  const toggleVehicle = (id: string) => {
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === id
          ? { ...v, enabled: !v.enabled, expanded: !v.enabled ? true : v.expanded }
          : v
      )
    );
  };

  const toggleVehicleExpand = (id: string) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, expanded: !v.expanded } : v))
    );
  };

  // Update inline "Specify Vehicle" name for the built-in "Others" option
  const updateOtherVehicleName = (id: string, value: string) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? { ...v, customName: value } : v))
    );
  };

  // Toggle Local / OutStation group
  const toggleGroup = (vehicleId: string, group: 'local' | 'outStation') => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;
        const nextEnabled = !v[group].enabled;
        return {
          ...v,
          [group]: {
            ...v[group],
            enabled: nextEnabled,
            expanded: nextEnabled ? true : v[group].expanded,
          },
        };
      })
    );
  };

  const toggleGroupExpand = (vehicleId: string, group: 'local' | 'outStation') => {
    setVehicles((prev) =>
      prev.map((v) =>
        v.id === vehicleId
          ? {
              ...v,
              [group]: { ...v[group], expanded: !v[group].expanded },
            }
          : v
      )
    );
  };

  // Toggle sub-service (Personal / Wedding / Office / One Way / Round Trip)
  const toggleSubService = (
    vehicleId: string,
    group: 'local' | 'outStation',
    subKey: string
  ) => {
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;
        const currentGroup = v[group] as Record<string, any>;
        const currentSub = currentGroup[subKey] as PricingFields;
        return {
          ...v,
          [group]: {
            ...currentGroup,
            [subKey]: { ...currentSub, enabled: !currentSub.enabled },
          },
        };
      })
    );
  };

  // Update pricing input field
  const updatePricingField = (
    vehicleId: string,
    group: 'local' | 'outStation',
    subKey: string,
    field: keyof Omit<PricingFields, 'enabled'>,
    value: string
  ) => {
    const cleaned = value.replace(/[^0-9.]/g, '');
    setVehicles((prev) =>
      prev.map((v) => {
        if (v.id !== vehicleId) return v;
        const currentGroup = v[group] as Record<string, any>;
        const currentSub = currentGroup[subKey] as PricingFields;
        return {
          ...v,
          [group]: {
            ...currentGroup,
            [subKey]: { ...currentSub, [field]: cleaned },
          },
        };
      })
    );
  };

  // Add custom vehicle from green "+" icon modal
  const handleAddCustomVehicle = () => {
    const trimmed = customVehicleName.trim();
    if (!trimmed) return;
    const newId = `custom_${Date.now()}`;
    const newVehicle: VehicleServiceConfig = {
      ...createVehicleConfig(newId, trimmed, true),
      enabled: true,
      expanded: true,
    };
    setVehicles((prev) => [...prev, newVehicle]);
    setCustomVehicleName('');
    setAddModalVisible(false);
  };

  const handleSave = () => {
    if (onSave) onSave(vehicles);
  };

  const renderPricingBox = (
    vehicleId: string,
    group: 'local' | 'outStation',
    subKey: string,
    label: string,
    pricing: PricingFields
  ) => (
    <View key={subKey} style={styles.subContainer}>
      <TouchableOpacity
        style={styles.checkRow}
        activeOpacity={0.7}
        onPress={() => toggleSubService(vehicleId, group, subKey)}
      >
        <View style={[styles.checkbox, pricing.enabled && styles.checkboxChecked]}>
          {pricing.enabled && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text style={styles.subLabel}>{label}</Text>
      </TouchableOpacity>

      {pricing.enabled && (
        <View style={styles.pricingCard}>
          <Text style={styles.pricingTitle}>Set Pricing</Text>

          <Text style={styles.inputLabel}>Driver Price</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="e.g. 500"
            placeholderTextColor="#999"
            value={pricing.driverPrice}
            onChangeText={(val) =>
              updatePricingField(vehicleId, group, subKey, 'driverPrice', val)
            }
          />

          <Text style={styles.inputLabel}>Vehicle Rent</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="e.g. 1200"
            placeholderTextColor="#999"
            value={pricing.vehicleRent}
            onChangeText={(val) =>
              updatePricingField(vehicleId, group, subKey, 'vehicleRent', val)
            }
          />

          <Text style={styles.inputLabel}>KM Limit</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="e.g. 40"
            placeholderTextColor="#999"
            value={pricing.kmLimit}
            onChangeText={(val) =>
              updatePricingField(vehicleId, group, subKey, 'kmLimit', val)
            }
          />

          <Text style={styles.inputLabel}>Price per KM [After Limit]</Text>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            placeholder="e.g. 12"
            placeholderTextColor="#999"
            value={pricing.pricePerKm}
            onChangeText={(val) =>
              updatePricingField(vehicleId, group, subKey, 'pricePerKm', val)
            }
          />
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header matching mockup */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation?.goBack()}
          activeOpacity={0.7}
        >
          <Text style={styles.backIcon}>◁</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Vehicle Services &amp; Pricing</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setAddModalVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {vehicles.map((vehicle) => (
            <View key={vehicle.id} style={styles.vehicleCard}>
              {/* Vehicle Header Row (Checkbox + Name + Dropdown Arrow) */}
              <View style={styles.vehicleHeaderRow}>
                <TouchableOpacity
                  style={styles.vehicleCheckTouch}
                  onPress={() => toggleVehicle(vehicle.id)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.checkboxLarge,
                      vehicle.enabled && styles.checkboxChecked,
                    ]}
                  >
                    {vehicle.enabled && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={styles.vehicleName}>{vehicle.name}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.dropdownToggle}
                  onPress={() => toggleVehicleExpand(vehicle.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.chevron}>
                    {vehicle.expanded ? '▲' : '▼'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Expanded Vehicle Body */}
              {vehicle.expanded && (
                <View style={styles.vehicleBody}>
                  {/* Inline Specify field when "Others" is expanded */}
                  {vehicle.id === 'others' && (
                    <View style={styles.otherSpecifyBox}>
                      <Text style={styles.inputLabel}>Specify Vehicle Type</Text>
                      <TextInput
                        style={styles.input}
                        placeholder="e.g. Tempo Traveller, Mini Bus"
                        placeholderTextColor="#999"
                        value={vehicle.customName || ''}
                        onChangeText={(val) =>
                          updateOtherVehicleName(vehicle.id, val)
                        }
                      />
                    </View>
                  )}

                  {/* LOCAL DROPDOWN */}
                  <View style={styles.groupBlock}>
                    <View style={styles.groupHeaderRow}>
                      <TouchableOpacity
                        style={styles.checkRow}
                        onPress={() => toggleGroup(vehicle.id, 'local')}
                        activeOpacity={0.7}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            vehicle.local.enabled && styles.checkboxChecked,
                          ]}
                        >
                          {vehicle.local.enabled && (
                            <Text style={styles.checkmark}>✓</Text>
                          )}
                        </View>
                        <Text style={styles.groupLabel}>Local</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.dropdownToggle}
                        onPress={() => toggleGroupExpand(vehicle.id, 'local')}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.chevronSmall}>
                          {vehicle.local.expanded ? '▲' : '▼'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {vehicle.local.expanded && (
                      <View style={styles.groupBody}>
                        {renderPricingBox(
                          vehicle.id,
                          'local',
                          'personal',
                          'Personal',
                          vehicle.local.personal
                        )}
                        {renderPricingBox(
                          vehicle.id,
                          'local',
                          'wedding',
                          'Wedding',
                          vehicle.local.wedding
                        )}
                        {renderPricingBox(
                          vehicle.id,
                          'local',
                          'office',
                          'Office',
                          vehicle.local.office
                        )}
                      </View>
                    )}
                  </View>

                  {/* OUTSTATION DROPDOWN */}
                  <View style={styles.groupBlock}>
                    <View style={styles.groupHeaderRow}>
                      <TouchableOpacity
                        style={styles.checkRow}
                        onPress={() => toggleGroup(vehicle.id, 'outStation')}
                        activeOpacity={0.7}
                      >
                        <View
                          style={[
                            styles.checkbox,
                            vehicle.outStation.enabled && styles.checkboxChecked,
                          ]}
                        >
                          {vehicle.outStation.enabled && (
                            <Text style={styles.checkmark}>✓</Text>
                          )}
                        </View>
                        <Text style={styles.groupLabel}>OutStation</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.dropdownToggle}
                        onPress={() => toggleGroupExpand(vehicle.id, 'outStation')}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.chevronSmall}>
                          {vehicle.outStation.expanded ? '▲' : '▼'}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    {vehicle.outStation.expanded && (
                      <View style={styles.groupBody}>
                        {renderPricingBox(
                          vehicle.id,
                          'outStation',
                          'oneWay',
                          'One Way',
                          vehicle.outStation.oneWay
                        )}
                        {renderPricingBox(
                          vehicle.id,
                          'outStation',
                          'roundTrip',
                          'Round Trip',
                          vehicle.outStation.roundTrip
                        )}
                      </View>
                    )}
                  </View>
                </View>
              )}
            </View>
          ))}

          {/* Save Button */}
          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            activeOpacity={0.85}
          >
            <Text style={styles.saveButtonText}>Save &amp; Continue</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modal for Green "+" Icon — Specify Custom Vehicle (Others) */}
      <Modal
        visible={addModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add Other Vehicle</Text>
            <Text style={styles.modalSubtitle}>
              Specify the vehicle type to configure Local &amp; OutStation pricing.
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Tempo Traveller, Mini Bus"
              placeholderTextColor="#999"
              value={customVehicleName}
              onChangeText={setCustomVehicleName}
              autoFocus
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => {
                  setCustomVehicleName('');
                  setAddModalVisible(false);
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.modalAddBtn,
                  !customVehicleName.trim() && styles.disabledBtn,
                ]}
                disabled={!customVehicleName.trim()}
                onPress={handleAddCustomVehicle}
              >
                <Text style={styles.modalAddText}>Add Vehicle</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: '#000000',
    backgroundColor: '#FFFFFF',
  },
  backButton: {
    padding: 6,
  },
  backIcon: {
    fontSize: 20,
    color: '#000000',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
    flex: 1,
    textAlign: 'center',
  },
  addButton: {
    width: 44,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 24,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  vehicleCard: {
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
  },
  vehicleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#FAFAFA',
  },
  vehicleCheckTouch: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  vehicleName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
    marginLeft: 12,
  },
  vehicleBody: {
    paddingHorizontal: 14,
    paddingBottom: 12,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  otherSpecifyBox: {
    marginTop: 8,
    marginBottom: 4,
  },
  groupBlock: {
    marginTop: 10,
  },
  groupHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  groupLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 10,
  },
  groupBody: {
    marginLeft: 18,
    marginTop: 4,
  },
  subContainer: {
    marginBottom: 10,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  subLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111111',
    marginLeft: 10,
  },
  checkboxLarge: {
    width: 24,
    height: 24,
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxChecked: {
    backgroundColor: '#000000',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  dropdownToggle: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  chevron: {
    fontSize: 14,
    color: '#000000',
  },
  chevronSmall: {
    fontSize: 12,
    color: '#444444',
  },
  pricingCard: {
    marginTop: 6,
    marginLeft: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 8,
    backgroundColor: '#F9F9F9',
  },
  pricingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333333',
    marginTop: 6,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#000000',
    backgroundColor: '#FFFFFF',
  },
  saveButton: {
    marginTop: 12,
    backgroundColor: '#000000',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 10,
    padding: 18,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#555555',
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#000000',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  modalCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 6,
  },
  modalCancelText: {
    color: '#000000',
    fontWeight: '600',
    fontSize: 13,
  },
  modalAddBtn: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: '#16A34A',
    borderRadius: 6,
  },
  disabledBtn: {
    opacity: 0.45,
  },
  modalAddText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
