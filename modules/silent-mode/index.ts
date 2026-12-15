import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo-modules-core';

type SilentModeNative = {
  isAvailable(): boolean;
  hasPolicyAccess(): boolean;
  getRingerMode(): 'normal' | 'vibrate' | 'silent';
  requestPolicyAccess(): boolean;
  setRingerMode(mode: 'normal' | 'vibrate' | 'silent'): boolean;
};

const native = Platform.OS === 'android'
  ? requireOptionalNativeModule<SilentModeNative>('SilentMode')
  : null;

export const silentMode = {
  available: () => native?.isAvailable() ?? false,
  hasPolicyAccess: () => native?.hasPolicyAccess() ?? false,
  getRingerMode: () => native?.getRingerMode() ?? 'normal',
  requestPolicyAccess: () => native?.requestPolicyAccess() ?? false,
  setRingerMode: (mode: 'normal' | 'vibrate' | 'silent') => native?.setRingerMode(mode) ?? false,
};
