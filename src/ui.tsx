import type { ReactNode, Ref } from 'react';
import { Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './icons';
import { useDemo } from './demo';
import { useV2Theme } from './v2/state';

const light = {
  bg: '#f8f5ef', card: '#fffdf8', text: '#242229', muted: '#605b65', border: '#e8dfd6',
  red: '#a21f46', redOn: '#fff8f6', rose: '#f7e2e8', subtle: '#efe8df', glass: 'rgba(255,253,251,0.92)',
  outline: '#81737c', success: '#22634a', warning: '#784605', destructive: '#a32d3b',
};
const dark = {
  bg: '#181318', card: '#241b22', text: '#f8edf0', muted: '#c4b1b9', border: '#40313a',
  red: '#ff9db6', redOn: '#351019', rose: '#482432', subtle: '#30252c', glass: 'rgba(36,27,34,0.93)',
  outline: '#8a7683', success: '#93dcb8', warning: '#ffc36a', destructive: '#ffadb5',
};

export const space = { xs: 4, sm: 8, md: 12, inset: 16, lg: 20, section: 24, xl: 32 } as const;
export const radius = { inset: 8, control: 12, group: 16, feature: 22 } as const;

export function usePalette() {
  const systemDark = useDemo().dark;
  const theme = useV2Theme();
  if (theme === 'Midnight') return { ...dark, bg:'#141821', card:'#1d2430', border:'#364150', subtle:'#273042' };
  if (theme === 'Rosé') return systemDark ? dark : { ...light, bg:'#fbf0f2', card:'#fff8f9', border:'#efdae2' };
  return systemDark ? dark : light;
}

const typography = StyleSheet.create({
  title: { fontSize: 34, fontWeight: '700', letterSpacing: -1, lineHeight: 41 },
  heading: { fontSize: 22, fontWeight: '700', letterSpacing: -0.55, lineHeight: 28 },
  body: { fontSize: 17, lineHeight: 23 },
  label: { fontSize: 16, fontWeight: '600', lineHeight: 22 },
  meta: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 1.5, lineHeight: 18 },
});

export function Copy({ children, kind = 'body', color, style, heading = false }: {
  children: ReactNode;
  kind?: keyof typeof typography;
  color?: string;
  style?: StyleProp<TextStyle>;
  heading?: boolean;
}) {
  const palette = usePalette();
  return <Text accessibilityRole={heading ? 'header' : undefined}
    style={[typography[kind], { color: color ?? palette.text }, style]}>{children}</Text>;
}

export function Brand() {
  const palette = usePalette();
  return (
    <View style={styles.brand}>
      <View style={[styles.brandMark, { backgroundColor: '#a91942' }]}><Icon name="prized" color="#fff8f3" size={23} /></View>
      <Copy kind="heading" color={palette.text} style={{ letterSpacing: -0.8 }}>Prized</Copy>
    </View>
  );
}

export function Screen({ children, sheet = false, nativeHeader = false, refreshable = false, scrollRef }: {
  children: ReactNode; sheet?: boolean; nativeHeader?: boolean; refreshable?: boolean; scrollRef?: Ref<ScrollView>;
}) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  const { signedIn, refresh, syncError, syncing, cloudEnabled } = useDemo();
  return (
    <ScrollView
      ref={scrollRef}
      style={{ backgroundColor: palette.bg }}
      automaticallyAdjustsScrollIndicatorInsets
      contentInsetAdjustmentBehavior={nativeHeader ? 'automatic' : 'never'}
      refreshControl={refreshable && cloudEnabled && Platform.OS !== 'web' ?
        <RefreshControl refreshing={syncing} onRefresh={refresh} tintColor={palette.red} colors={[palette.red]}/> : undefined}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: sheet || nativeHeader ? space.inset : Math.max(insets.top, 22) + 6,
        paddingBottom: Math.max(insets.bottom, space.lg) + space.sm,
      }}
    >
      <View style={styles.content}>
        {syncError && (
          <View accessibilityRole="alert" style={{ backgroundColor: palette.rose, borderRadius: 14, paddingHorizontal: 14, paddingTop: 10, paddingBottom: signedIn ? 0 : 10 }}>
            <Copy kind="meta" color={palette.red}>{syncError}</Copy>
            {!syncing && <TextButton label="Retry sync" onPress={refresh} />}
          </View>
        )}
        {children}
      </View>
    </ScrollView>
  );
}

export function Title({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  const palette = usePalette();
  return (
    <View style={styles.titleRow}>
      <View style={{ flex: 1, gap: 4 }}>
        <Copy kind="title" heading>{title}</Copy>
        {subtitle && <Copy color={palette.muted}>{subtitle}</Copy>}
      </View>
      {action}
    </View>
  );
}

export function Section({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <View style={{ gap: 11 }}>
      <View style={styles.sectionTitle}>
        <Copy kind="heading" heading>{title}</Copy>
        {action}
      </View>
      {children}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const palette = usePalette();
  return <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }, style]}>{children}</View>;
}

export function Badge({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  const palette = usePalette();
  return (
    <View style={[styles.badge, { backgroundColor: accent ? palette.rose : palette.subtle }]}>
      <Copy kind="meta" color={accent ? palette.red : palette.muted} style={{ fontWeight: '700' }}>{children}</Copy>
    </View>
  );
}

export function Button({ label, icon, onPress, secondary = false, disabled = false }: {
  label: string; icon?: IconName; onPress: () => void; secondary?: boolean; disabled?: boolean;
}) {
  const palette = usePalette();
  const color = secondary ? palette.red : palette.redOn;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: secondary ? palette.rose : palette.red, opacity: disabled ? 0.48 : pressed ? 0.76 : 1 }]}>
      <Copy kind="label" color={color} style={{ textAlign: 'center', fontWeight: '700' }}>{label}</Copy>
      {icon && <Icon name={icon} color={color} size={18} />}
    </Pressable>
  );
}

export function IconButton({ label, icon, onPress }: { label: string; icon: IconName; onPress: () => void }) {
  const palette = usePalette();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [styles.iconButton, { backgroundColor: palette.subtle, opacity: pressed ? 0.7 : 1 }]}>
      <Icon name={icon} color={palette.text} />
    </Pressable>
  );
}

export function TextButton({ label, onPress }: { label: string; onPress: () => void }) {
  const palette = usePalette();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8}
      style={({ pressed }) => ({ alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
      <Copy kind="label" color={palette.red}>{label}</Copy>
    </Pressable>
  );
}

export function Row({ label, detail, icon, onPress, trailing, selected, accessibilityLabel }: {
  label: string; detail?: string; icon?: IconName; onPress?: () => void; trailing?: ReactNode; selected?: boolean; accessibilityLabel?: string;
}) {
  const palette = usePalette();
  const content = (
    <>
      {icon && <View style={[styles.rowIcon, { backgroundColor: palette.rose }]}><Icon name={icon} color={palette.red} size={20} /></View>}
      <View style={{ flex: 1, gap: 2 }}>
        <Copy kind="label">{label}</Copy>
        {detail && <Copy kind="meta" color={palette.muted}>{detail}</Copy>}
      </View>
      {trailing ?? (onPress && <Icon name="chevron" color={palette.muted} size={17} />)}
    </>
  );
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      accessibilityState={selected === undefined ? undefined : { selected }} onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: pressed ? palette.subtle : 'transparent' }]}>{content}</Pressable>
  );
}

export function Divider() {
  const palette = usePalette();
  return <View style={{ backgroundColor: palette.border, height: StyleSheet.hairlineWidth, marginHorizontal: 16 }} />;
}

export function Progress({ value, label }: { value: number; label: string }) {
  const palette = usePalette();
  const percent = Math.round(value * 100);
  return (
    <View accessibilityRole="progressbar" accessibilityLabel={label}
      aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}
      style={[styles.track, { backgroundColor: palette.subtle }]}>
      <View style={{ height: '100%', width: `${percent}%`, backgroundColor: palette.red, borderRadius: 6 }} />
    </View>
  );
}

export function Segments<T extends string>({ options, value, onChange }: {
  options: readonly T[]; value: T; onChange: (next: T) => void;
}) {
  const palette = usePalette();
  return (
    <View style={[styles.segments, { backgroundColor: palette.subtle }]}>
      {options.map((option) => (
        <Pressable key={option} accessibilityRole="tab" aria-selected={option === value}
          onPress={() => onChange(option)}
          style={[styles.segment, { backgroundColor: option === value ? palette.card : 'transparent' }]}>
          <Copy kind="meta" color={option === value ? palette.text : palette.muted}
            style={{ textAlign: 'center', fontWeight: option === value ? '700' : '600' }}>{option}</Copy>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  content: { width: '100%', maxWidth: 660, alignSelf: 'center', paddingHorizontal: space.inset, gap: space.section },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  card: { borderRadius: radius.group, borderCurve: 'continuous', overflow: 'hidden' },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 16, alignSelf: 'flex-start' },
  button: { minHeight: 50, borderRadius: radius.control, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: space.sm, paddingHorizontal: space.inset, paddingVertical: space.md },
  iconButton: { borderRadius: radius.control, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  row: { minHeight: 52, paddingHorizontal: space.md, paddingVertical: space.md, flexDirection: 'row', alignItems: 'center', gap: space.md },
  rowIcon: { width: 28, height: 32, borderRadius: radius.inset, alignItems: 'center', justifyContent: 'center' },
  track: { height: 7, borderRadius: 6, overflow: 'hidden' },
  segments: { flexDirection: 'row', gap: 3, padding: 4, borderRadius: 15 },
  segment: { flex: 1, minHeight: 44, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5, paddingVertical: 4 },
});
