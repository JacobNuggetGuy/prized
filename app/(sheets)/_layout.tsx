import { Stack } from 'expo-router';
import { usePalette, useStaticPalette } from '../../src/ui';

export default function Sheets() {
  const palette = usePalette();
  const colors = useStaticPalette();
  return <Stack screenOptions={{ headerShown: true, headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal',
    headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.text, contentStyle: { backgroundColor: palette.bg } }} />;
}
