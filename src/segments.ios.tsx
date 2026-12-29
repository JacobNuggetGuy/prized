import SegmentedControl from '@react-native-segmented-control/segmented-control';
import { useWindowDimensions, View } from 'react-native';
import { selectionHaptic } from './haptics';
import { AccessibleSegments, type SegmentsProps } from './segments-fallback';

export function Segments<T extends string>({ options, value, onChange }: SegmentsProps<T>) {
  const { width, fontScale } = useWindowDimensions();

  function select(next: T | undefined) {
    if (next === undefined || next === value) return;
    selectionHaptic();
    onChange(next);
  }

  // The UIKit control uses one line per segment. Keep long labels legible at accessibility sizes.
  const needsWrap = fontScale > 1.35 || (width < 360 && options.some((label) => label.length >= 13));
  if (needsWrap) return <AccessibleSegments options={options} value={value} onChange={select}/>;

  return <View style={{ minHeight: 44, justifyContent: 'center' }}>
    <SegmentedControl values={[...options]} selectedIndex={options.indexOf(value)}
      style={{ height: 44 }} onChange={(event) => select(options[event.nativeEvent.selectedSegmentIndex])}/>
  </View>;
}
