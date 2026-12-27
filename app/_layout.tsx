import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DemoProvider, useDemo } from '../src/demo';
import { V2Provider, useV2 } from '../src/v2/state';
import { usePalette } from '../src/ui';

function Navigator() {
  const { signedIn, dark } = useDemo();
  const { ready,data } = useV2();
  const showApp = signedIn && ready && !!data.mode;
  const palette = usePalette();
  const darkNavigation = dark || data.profile.theme === 'Midnight';
  const base = darkNavigation ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: palette.bg, card: palette.card, primary: palette.red, text: palette.text, border: palette.border } }}>
      <StatusBar style={darkNavigation ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.bg } }}>
        <Stack.Protected guard={!showApp}>
          <Stack.Screen name="index" />
        </Stack.Protected>
        <Stack.Protected guard={showApp}>
          <Stack.Screen name="(main)" />
          <Stack.Screen name="(sheets)" options={{ presentation: 'formSheet', sheetAllowedDetents: [1], sheetGrabberVisible: true }} />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return <DemoProvider><V2Provider><Navigator /></V2Provider></DemoProvider>;
}
