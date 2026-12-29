import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useLayoutEffect } from 'react';
import { Appearance, Platform } from 'react-native';
import { DemoProvider, useDemo } from '../src/demo';
import { V2Provider, useV2 } from '../src/v2/state';
import { usePalette, useStaticPalette } from '../src/ui';
import { canEditPositions } from '../src/schedule/model';

function Navigator() {
  const { signedIn, dark, starting, syncError, appearance } = useDemo();
  const { ready,data } = useV2();
  const showApp = ready && !!data.mode && (signedIn || (!starting && !!syncError));
  const palette = usePalette();
  const staticPalette = useStaticPalette();
  const darkNavigation = dark || data.profile.theme === 'Midnight';
  const base = darkNavigation ? DarkTheme : DefaultTheme;
  const nativeAppearance = data.profile.theme === 'Midnight' ? 'dark' : appearance === 'system' ? 'unspecified' : appearance;
  useLayoutEffect(() => {
    if (Platform.OS === 'ios') Appearance.setColorScheme(nativeAppearance);
  }, [nativeAppearance]);
  const pageOptions = { headerShown: Platform.OS !== 'web', headerTintColor: staticPalette.text,
    headerStyle: { backgroundColor: staticPalette.bg }, headerShadowVisible: false, headerBackButtonDisplayMode: 'minimal' as const };
  const editorOptions = { presentation: 'formSheet' as const, sheetAllowedDetents: [0.7, 1], sheetGrabberVisible: true,
    headerShown: true, headerShadowVisible: false, headerTintColor: staticPalette.text, headerStyle: { backgroundColor: staticPalette.bg } };

  return (
    <ThemeProvider value={{ ...base, colors: { ...base.colors, background: staticPalette.bg, card: staticPalette.card,
      primary: staticPalette.red, text: staticPalette.text, border: staticPalette.border } }}>
      <StatusBar style={darkNavigation ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.bg } }}>
        <Stack.Protected guard={!showApp}>
          <Stack.Screen name="index" />
        </Stack.Protected>
        <Stack.Protected guard={showApp}>
          <Stack.Screen name="(main)" />
          <Stack.Screen name="(sheets)" options={{ presentation: 'formSheet', sheetAllowedDetents: [0.5, 1], sheetGrabberVisible: true }} />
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
