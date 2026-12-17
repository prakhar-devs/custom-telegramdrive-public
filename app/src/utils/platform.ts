import { type as osType } from '@tauri-apps/plugin-os';

// Resolve once because the platform cannot change during an app session.
export const isAndroidPlatform = ((): boolean => {
  try {
    return osType() === 'android';
  } catch {
    return typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
  }
})();

// Android and iOS have no desktop transfer engine; the frontend runs their upload queue.
export const isMobilePlatform = ((): boolean => {
  try {
    return osType() === 'android' || osType() === 'ios';
  } catch {
    return isAndroidPlatform;
  }
})();

export function isWindowsPlatform(): boolean {
  try {
    return osType() === 'windows';
  } catch {
    return typeof navigator !== 'undefined' && /windows/i.test(navigator.userAgent);
  }
}
