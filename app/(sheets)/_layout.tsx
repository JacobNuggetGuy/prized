import { Stack } from 'expo-router';
import { usePalette } from '../../src/ui';

export default function Sheets() {
  const palette = usePalette();
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.bg } }} />;
}
