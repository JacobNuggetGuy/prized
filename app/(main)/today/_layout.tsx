import { useRouter } from 'expo-router';
import { HeaderAction, TabStack } from '../../../src/tab-stack';
import { useV2, wallet } from '../../../src/v2/state';

function MoolahChip() {
  const router = useRouter();
  const { data } = useV2();
  const balance = wallet(data);
  return <HeaderAction label={`Shop, ${balance} Moolah`} text={`${balance} Moolah`} onPress={() => router.push('/rewards')}/>;
}

export default function TodayStack() {
  return <TabStack title="Today" headerRight={() => <MoolahChip/>}/>;
}
