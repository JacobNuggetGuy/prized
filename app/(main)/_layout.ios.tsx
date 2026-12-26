import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { DynamicColorIOS } from 'react-native';
import { tabs } from '../../src/icons';
import { usePalette } from '../../src/ui';

export const unstable_settings = { initialRouteName: 'today' };

const images = {
  today: require('../../assets/tabs/today.png'),
  baton: require('../../assets/tabs/baton.png'),
  schedule: require('../../assets/tabs/schedule.png'),
  team: require('../../assets/tabs/team.png'),
  more: require('../../assets/tabs/more.png'),
};

export default function IOSTabs() {
  const palette = usePalette();
  return (
    <NativeTabs tintColor={palette.red} iconColor={DynamicColorIOS({ light: '#54464e', dark: '#dbc8d0' })}>
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.route} name={tab.route}>
          <NativeTabs.Trigger.Label>{tab.label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon src={images[tab.icon]} renderingMode="template" />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
