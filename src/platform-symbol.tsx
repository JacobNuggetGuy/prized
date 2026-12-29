import type { ReactElement } from 'react';
import type { IconName } from './icons';

export type PlatformSymbolProps = { name: IconName; color: string; size: number; fallback: ReactElement };
export function PlatformSymbol({ fallback }: PlatformSymbolProps) {
  return fallback;
}
