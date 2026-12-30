import Svg, { Path } from 'react-native-svg';
import type { ColorValue } from 'react-native';
import { PlatformSymbol } from './platform-symbol';

const paths = {
  prized: 'M8.5 20v-8a3.5 3.5 0 0 1 7 0v8M8.5 15h7M12 16.8v.1M12 19v.1M12 6.2a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6Z',
  today: 'M12 3.4v2m0 13.2v2M3.4 12h2m13.2 0h2M5.9 5.9l1.4 1.4m9.4 9.4 1.4 1.4m0-12.2-1.4 1.4m-9.4 9.4-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  baton: 'M5.2 19a2.4 2.4 0 0 1 0-3.4L15.6 5.2A2.4 2.4 0 1 1 19 8.6L8.6 19a2.4 2.4 0 0 1-3.4 0ZM12 8.8l3.4 3.4M7.4 13.4l3.4 3.4M4.5 7.5h4m-2-2v4',
  schedule: 'M7.5 3.5v3m9-3v3M4 9h16M6.5 5.5h11A2.5 2.5 0 0 1 20 8v10a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18V8a2.5 2.5 0 0 1 2.5-2.5Zm2.2 9.6 2 2 4.6-4.6',
  team: 'M14.5 5.5a2.5 2.5 0 0 1 0 4.7m2 3.3a3.5 3.5 0 0 1 3.5 3.5v1m-4.5 1.5H4.5a1 1 0 0 1-1-1V17a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4v1.5a1 1 0 0 1-1 1ZM13 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  profile: 'M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  more: 'M5 12h.01m6.99 0h.01m6.99 0h.01',
  arrow: 'M4.5 12h14m-5-5 5 5-5 5',
  back: 'M19.5 12h-14m5-5-5 5 5 5',
  chevron: 'm9 5 7 7-7 7',
  down: 'm5 9 7 7 7-7',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  star: 'M12 2.8 14 9l6.2 3-6.2 2.5-2 6.7-2-6.7L3.8 12 10 9 12 2.8Z',
  megaphone: 'M4 10v5h4l9 4V6l-9 4H4Zm4 5 1 4m11-9 1-1m-1 5h2',
  check: 'm4.5 12.5 5 5 10-11',
  plus: 'M12 5v14M5 12h14',
  close: 'm6 6 12 12M18 6 6 18',
  lock: 'M8 10V7a4 4 0 0 1 8 0v3m-4 4v3M7 10h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Z',
  heart: 'M12 20 4.6 12.8A4.5 4.5 0 1 1 11 6.5l1 1 1-1a4.5 4.5 0 1 1 6.4 6.3L12 20Z',
  bag: 'M5 8h14l2 12H3L5 8Zm4 2V6a3 3 0 0 1 6 0v4',
  camera: "M4 7h4l2-2h4l2 2h4v12H4V7Zm12 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  book: 'M12 6v14m0-14C9 3 5 3 3 4v14c3-1 6-1 9 2 3-3 6-3 9-2V4c-2-1-6-1-9 2Z',
  chat: 'M20 11.5a7.8 7.8 0 0 1-8 7.5H5l1.4-3A7 7 0 0 1 4 11.5 7.8 7.8 0 0 1 12 4a7.8 7.8 0 0 1 8 7.5Z',
  document: 'M7 3h7l5 5v12H5V3Zm7 0v5h5M8.5 12h7m-7 4h7',
  settings: 'M10 3h4l.5 2.4 1.7 1 2.3-.8 2 3.5-1.8 1.6v2.6l1.8 1.6-2 3.5-2.3-.8-1.7 1L14 21h-4l-.5-2.4-1.7-1-2.3.8-2-3.5 1.8-1.6v-2.6L3.5 9.1l2-3.5 2.3.8 1.7-1L10 3Zm5 9a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  edit: 'm4 16-1 5 5-1L20 8l-4-4L4 16Zm10-10 4 4',
  erase: 'm4 12 6-6h10v12H10Zm8-2 4 4m0-4-4 4',
  alert: 'M12 8v5m0 3h.01M12 3.5l9 16H3l9-16Z',
  replay: 'M5 10a7 7 0 1 1 1.5 7.7M5 5v5h5',
};

export type IconName = keyof typeof paths;

export function Icon({ name, color = '#261a1e', size = 22 }: {
  name: IconName;
  color?: ColorValue;
  size?: number;
}) {

  return (
    <PlatformSymbol name={name} color={color} size={size} fallback={<Svg width={size} height={size} viewBox="0 0 24 24" accessibilityElementsHidden aria-hidden>
      <Path d={paths[name]} stroke={color} strokeWidth={name === 'more' ? 3.4 : 1.75}
        strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>}/>
  );
}

export const tabs = [
  { route: 'today', label: 'Today', icon: 'today' },
  { route: 'schedule', label: 'Schedule', icon: 'schedule' },
  { route: 'team', label: 'Team', icon: 'team' },
  { route: 'profile', label: 'Profile', icon: 'profile' },
] as const;
