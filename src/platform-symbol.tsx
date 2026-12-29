import type { ReactElement } from 'react';
import type { ColorValue } from 'react-native';
import type { IconName } from './icons';

export type PlatformSymbolProps = { name: IconName; color: ColorValue; size: number; fallback: ReactElement };
export function PlatformSymbol({ fallback }: PlatformSymbolProps) {
  return fallback;
}
