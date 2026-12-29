import { useScrollToTop } from '@react-navigation/native';
import { useRef } from 'react';
import { Platform } from 'react-native';

export function useTabScrollToTop(ref: Parameters<typeof useScrollToTop>[0]) {
  // UIKit already resets the adjusted content offset on a native tab's second tap.
  const nativeTab = useRef(null);
  useScrollToTop(Platform.OS === 'ios' ? nativeTab : ref);
}
