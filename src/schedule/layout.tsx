import { useRouter } from 'expo-router';
import { FlatList, Platform, Pressable, ScrollView, StyleSheet, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';
import { Icon } from '../icons';
import { Copy, IconButton, TextButton, Title, radius, space, usePalette } from '../ui';
import { dayLabel, offsetDate, startOfWeek, storeToday } from '../v2/data';
import { selectionHaptic } from '../haptics';

export function PageTitle({ title }: { title: string }) {
  const router = useRouter();
  if (Platform.OS !== 'web') return null;
  return <Title title={title} action={<IconButton label="Go back" icon="back" onPress={() => {
    if (router.canGoBack()) router.back();
    else router.replace('/schedule');
  }}/>}/>;
}

export function ScheduleList<T>({ rows, render, header, footer }: {
  rows: (T & { id: string })[]; render: ListRenderItem<T & { id: string }>; header: ReactNode; footer?: ReactNode;
}) {
  const p = usePalette(), insets = useSafeAreaInsets();
  return <FlatList data={rows} renderItem={render} keyExtractor={(item) => item.id}
    ListHeaderComponent={<View style={styles.header}>{header}</View>}
    ListFooterComponent={footer ? <View style={{ paddingTop: space.lg }}>{footer}</View> : undefined}
    style={{ backgroundColor: p.bg }} contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, space.lg) + space.inset }]}
    contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled"
    keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}/>;
}

export function WeekStrip({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const p = usePalette(), monday = startOfWeek(date), today = storeToday();
  return <View style={{ gap: space.xs }}>
    <View style={styles.weekTitle}>
      <IconButton label="Previous week" icon="back" onPress={() => onChange(offsetDate(date, -7))}/>
      <View style={{ flex: 1, gap: 2, alignItems: 'center' }}>
        <Copy kind="label" tabular style={{ textAlign: 'center' }}>
          {dayLabel(monday, { month: 'short', day: 'numeric' })}–{dayLabel(offsetDate(monday, 6), { month: 'short', day: 'numeric' })}
        </Copy>
        {monday !== startOfWeek(today) && <TextButton label="Today" onPress={() => onChange(today)}/>}
      </View>
      <IconButton label="Next week" icon="arrow" onPress={() => onChange(offsetDate(date, 7))}/>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1, gap: space.xs }}
      accessibilityLabel="Days of the week">
      {Array.from({ length: 7 }, (_, index) => {
        const day = offsetDate(monday, index), selected = date === day;
        return <Pressable key={day} accessibilityRole="button" accessibilityLabel={dayLabel(day)}
          accessibilityState={{ selected }} onPress={() => {
            if (!selected) { selectionHaptic(); onChange(day); }
          }}
          style={({ pressed }) => [styles.day, { backgroundColor: selected ? p.rose : pressed ? p.subtle : 'transparent' }]}>
          <Copy kind="meta" color={selected ? p.red : p.muted}>{dayLabel(day, { weekday: 'short' })}</Copy>
          <Copy kind="label" color={selected ? p.red : p.text} tabular>{Number(day.slice(-2))}</Copy>
        </Pressable>;
      })}
    </ScrollView>
  </View>;
}

export function Feedback({ message, tone = 'success' }: { message: string; tone?: 'success' | 'warning' }) {
  const p = usePalette();
  return <View role={tone === 'warning' ? 'alert' : 'status'} accessibilityLiveRegion="polite"
    style={{ flexDirection: 'row', alignItems: 'center', padding: space.md, gap: space.sm, borderRadius: radius.control, backgroundColor: p.subtle }}>
    <Icon name={tone === 'warning' ? 'alert' : 'check'} color={p[tone]} size={18}/>
    <Copy kind="meta" color={p[tone]} style={{ flex: 1 }}>{message}</Copy>
  </View>;
}

export function Empty({ title, detail }: { title: string; detail: string }) {
  const p = usePalette();
  return <View style={{ paddingVertical: space.section, gap: space.xs }}>
    <Copy kind="label">{title}</Copy>
    <Copy color={p.muted}>{detail}</Copy>
  </View>;
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: space.inset, paddingTop: space.md },
  header: { gap: space.inset, paddingBottom: space.inset },
  weekTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  day: { minWidth: 44, minHeight: 54, flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radius.control, paddingHorizontal: space.xs, paddingVertical: space.xs, gap: 2 },
});
