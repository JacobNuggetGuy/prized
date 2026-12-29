import { Pressable, StyleSheet, View } from 'react-native';
import { Copy, usePalette } from './ui';
import { radius, space } from './ui-tokens';

export type SegmentsProps<T extends string> = {
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
};

export function AccessibleSegments<T extends string>({ options, value, onChange }: SegmentsProps<T>) {
  const palette = usePalette();
  return <View accessibilityRole="tablist" style={[styles.group, { backgroundColor: palette.subtle }]}>
    {options.map((option) => (
      <Pressable key={option} accessibilityRole="tab" aria-selected={option === value} onPress={() => onChange(option)}
        style={({ pressed }) => [styles.segment, {
          backgroundColor: pressed ? palette.pressed : option === value ? palette.card : 'transparent',
        }]}>
        <Copy kind="meta" color={option === value ? palette.text : palette.muted}
          style={{ textAlign: 'center', fontWeight: option === value ? '700' : '600' }}>{option}</Copy>
      </Pressable>
    ))}
  </View>;
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, padding: space.xs },
  segment: { flexGrow: 1, flexBasis: '22%', minWidth: 56, minHeight: 44, borderRadius: radius.control,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.xs, paddingVertical: space.xs },
});
