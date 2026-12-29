import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Tabs } from 'expo-router';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Icon, tabs } from '../../src/icons';
import { Copy, usePalette } from '../../src/ui';

export const unstable_settings = { initialRouteName: 'today' };

function PrizedTabBar({ state, navigation, insets }: BottomTabBarProps) {
  const palette = usePalette();
  return (
    <View style={[styles.bar, {
      backgroundColor: palette.glass,
      borderColor: palette.border,
      marginBottom: Math.max(insets.bottom, Platform.OS === 'web' ? 12 : 6),
    }]} accessibilityRole="tablist">
      {tabs.map((tab) => {
        const target = state.routes.find((route) => route.name === tab.route);
        if (!target) return null;
        const focused = state.routes[state.index].key === target.key;
        const color = focused ? palette.red : palette.muted;
        return (
          <Pressable key={target.key} accessibilityRole="tab" accessibilityLabel={tab.label}
            aria-selected={focused}
            onPress={() => {
              const event = navigation.emit({ type: 'tabPress', target: target.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigation.navigate(target.name, target.params);
            }}
            style={({ pressed }) => [styles.tab, {
              backgroundColor: pressed ? focused ? palette.rosePressed : palette.pressed : focused ? palette.rose : 'transparent',
            }]}>
            <Icon name={tab.icon} color={color} size={21} />
            <Copy kind="meta" color={color} style={styles.label}>{tab.label}</Copy>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  const palette = usePalette();
  return (
    <Tabs initialRouteName="today" tabBar={(props) => <PrizedTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: palette.bg } }}>
      {tabs.map((tab) => <Tabs.Screen key={tab.route} name={tab.route} options={{ title: tab.label }} />)}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    alignSelf: 'center', width: '94%', maxWidth: 510, borderRadius: 34, borderWidth: 1,
    flexDirection: 'row', gap: 2, padding: 5, marginTop: 4,
    boxShadow: '0 5px 24px rgba(64, 23, 37, 0.13)',
  },
  tab: { flex: 1, minWidth: 0, minHeight: 52, borderRadius: 27, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, lineHeight: 15, textAlign: 'center', fontWeight: '700' },
});
