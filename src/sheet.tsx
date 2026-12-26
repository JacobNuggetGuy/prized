import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { IconButton, Screen, Title } from './ui';

export function Sheet({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  const router = useRouter();
  function close() {
    if (router.canGoBack()) router.back();
    else router.replace('/today');
  }

  return (
    <Screen sheet>
      <Title title={title} subtitle={subtitle} action={<IconButton label="Close sheet" icon="close" onPress={close} />} />
      {children}
    </Screen>
  );
}
