import { Stack } from 'expo-router';
import { Platform, Pressable, type PressableProps, type View } from 'react-native';
import type { ReactNode, Ref } from 'react';
import { Icon, type IconName } from './icons';
import { Copy, radius, usePalette, useStaticPalette } from './ui';

export function TabStack({ title, headerRight }: { title: string; headerRight?: () => ReactNode }) {
  const palette = usePalette();
  const colors = useStaticPalette();
  return <Stack screenOptions={{
    headerShown: true,
    headerShadowVisible: false,
    headerBackButtonDisplayMode: 'minimal',
    contentStyle: { backgroundColor: palette.bg },
    // Leave iOS chrome to UIKit. An opaque header background can hide large titles on iOS 26.
    ...(Platform.OS === 'ios' ? {
      headerLargeTitleEnabled: true,
      headerLargeTitleShadowVisible: false,
    } : { headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.text }),
  }}>
    <Stack.Screen name="index" options={{ title, headerRight }}/>
  </Stack>;
}

export function HeaderAction({ label, text, icon, ref, ...props }: PressableProps & {
  label: string; text?: string; icon?: IconName; ref?: Ref<View>;
}) {
  const palette = usePalette();
  return <Pressable {...props} ref={ref} accessibilityRole="button" accessibilityLabel={label}
    style={({ pressed }) => ({
      minWidth: 44, minHeight: 44, paddingHorizontal: text ? 8 : 0, borderRadius: radius.control,
      alignItems: 'center', justifyContent: 'center',
      backgroundColor: pressed ? palette.pressed : 'transparent',
    })}>
    {icon && <Icon name={icon} color={palette.red} size={22}/>}
    {text && <Copy kind="label" color={palette.red} maxFontSizeMultiplier={1.4} tabular>{text}</Copy>}
  </Pressable>;
}
