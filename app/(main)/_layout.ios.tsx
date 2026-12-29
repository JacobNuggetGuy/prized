import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { tabs } from '../../src/icons';
import { usePalette } from '../../src/ui';

export const unstable_settings = { initialRouteName: 'today' };

const images = {
  today: { default: 'sun.max', selected: 'sun.max.fill' },
  schedule: { default: 'calendar', selected: 'calendar' },
  team: { default: 'person.2', selected: 'person.2.fill' },
  profile: { default: 'person.crop.circle', selected: 'person.crop.circle.fill' },
} as const;

export default function IOSTabs() {
  const palette = usePalette();
  return (
    <NativeTabs minimizeBehavior="onScrollDown" tintColor={palette.red} iconColor={palette.muted}>
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.route} name={tab.route}>
          <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={images[tab.icon]} />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
