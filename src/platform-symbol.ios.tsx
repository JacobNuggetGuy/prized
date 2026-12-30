import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { View, type ColorValue } from 'react-native';
import type { ReactElement } from 'react';
import type { IconName } from './icons';

const symbols: Partial<Record<IconName, SymbolViewProps['name']>> = {
  today: 'sun.max', schedule: 'calendar', team: 'person.2', profile: 'person.crop.circle', more: 'ellipsis',
  back: 'chevron.left', chevron: 'chevron.right', down: 'chevron.down', arrow: 'arrow.right',
  clock: 'clock', star: 'star', megaphone: 'megaphone', check: 'checkmark', plus: 'plus', close: 'xmark',
  lock: 'lock', camera: 'camera', heart: 'heart', bag: 'bag', book: 'book', chat: 'bubble.left', document: 'doc.text',
  settings: 'gearshape', edit: 'pencil', erase: 'delete.left', alert: 'exclamationmark.triangle', replay: 'arrow.counterclockwise',
};

export function PlatformSymbol({ name, color, size, fallback }: {
  name: IconName; color: ColorValue; size: number; fallback: ReactElement;
}) {
  const symbol = symbols[name];
  if (!symbol) return fallback;
  return <View accessibilityElementsHidden aria-hidden>
    <SymbolView name={symbol} tintColor={color} size={size} weight="medium" style={{ width: size, height: size }}/>
  </View>;
}
