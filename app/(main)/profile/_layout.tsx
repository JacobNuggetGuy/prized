import { Link, useRouter } from 'expo-router';
import { Platform } from 'react-native';
import { HeaderAction, TabStack } from '../../../src/tab-stack';
import { useFeature } from '../../../src/v2/navigation';

function SettingsAction() {
  const open = useFeature();
  const router = useRouter();
  if (Platform.OS !== 'ios') return <HeaderAction label="Profile settings" icon="settings" onPress={() => open('settings')}/>;
  return <Link href={{ pathname: '/feature', params: { view: 'settings' } }} asChild>
    <Link.Trigger>
      <HeaderAction label="Profile settings" icon="settings"/>
    </Link.Trigger>
    <Link.Menu>
      <Link.MenuAction icon="pencil" onPress={() => open('edit')}>Edit profile</Link.MenuAction>
      <Link.MenuAction icon="doc.text" onPress={() => router.push('/resources')}>Forms and policies</Link.MenuAction>
    </Link.Menu>
  </Link>;
}

export default function ProfileStack() {
  return <TabStack title="Profile" headerRight={() => <SettingsAction/>}/>;
}
