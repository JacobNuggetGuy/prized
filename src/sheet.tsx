import { Stack, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { HeaderAction } from './tab-stack';
import { Copy, Screen, usePalette } from './ui';

export function SheetHeader({ title, dismissLabel = 'Close sheet', cancel = false, fallBack = '/today' }: {
  title: string; dismissLabel?: string; cancel?: boolean; fallBack?: '/today' | '/setup';
}) {
  const router = useRouter();
  function close() {
    if (router.canGoBack()) router.back();
    else router.replace(fallBack);
  }
  return <Stack.Screen options={{ title, headerRight: () => <HeaderAction label={dismissLabel} text={cancel ? 'Cancel' : 'Done'} onPress={close}/> }}/>;
}

export function Sheet({ title, subtitle, children, cancel = false, background }: {
  title: string; subtitle?: string; children: ReactNode; cancel?: boolean; background?: string;
}) {
  const palette = usePalette();
  return (
    <Screen sheet nativeHeader background={background}>
      <SheetHeader title={title} cancel={cancel}/>
      {subtitle && <Copy color={palette.muted} tabular>{subtitle}</Copy>}
      {children}
    </Screen>
  );
}
