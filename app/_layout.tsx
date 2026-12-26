import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DemoProvider, useDemo } from '../src/demo';
import { usePalette } from '../src/ui';

function Navigator() {
  const { signedIn, dark } = useDemo();
  const palette = usePalette();
  const base = dark ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: palette.bg, card: palette.card, primary: palette.red, text: palette.text, border: palette.border } }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.bg } }}>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="index" />
        </Stack.Protected>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(main)" />
          <Stack.Screen name="(sheets)" options={{ presentation: 'formSheet', sheetAllowedDetents: [1], sheetGrabberVisible: true }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return <DemoProvider><Navigator /></DemoProvider>;
}
