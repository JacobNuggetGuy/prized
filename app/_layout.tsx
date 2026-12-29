import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { DemoProvider, useDemo } from '../src/demo';
import { V2Provider, useV2 } from '../src/v2/state';
import { usePalette } from '../src/ui';
import { canEditPositions } from '../src/schedule/model';

function Navigator() {
  const { signedIn, dark, starting, syncError } = useDemo();
  const { ready,data } = useV2();
  const showApp = ready && !!data.mode && (signedIn || (!starting && !!syncError));
  const palette = usePalette();
  const darkNavigation = dark || data.profile.theme === 'Midnight';
  const base = darkNavigation ? DarkTheme : DefaultTheme;
  const pageOptions = { headerShown: Platform.OS !== 'web', headerTintColor: palette.text,
    headerStyle: { backgroundColor: palette.bg }, headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal' as const };
  const editorOptions = { presentation: 'formSheet' as const, sheetAllowedDetents: [0.7, 1], sheetGrabberVisible: true };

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
          <Stack.Screen name="team-roster" options={{ ...pageOptions, title: 'Who’s working' }}/>
        </Stack.Protected>
        <Stack.Protected guard={showApp && canEditPositions(data.mode)}>
          <Stack.Screen name="setup" options={{ ...pageOptions, title: 'Setup Board' }}/>
          <Stack.Screen name="setup-slot" options={editorOptions}/>
          <Stack.Screen name="setup-window" options={editorOptions}/>
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return <DemoProvider><V2Provider><Navigator /></V2Provider></DemoProvider>;
}
