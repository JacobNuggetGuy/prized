import { HeaderAction, TabStack } from '../../../src/tab-stack';
import { useFeature } from '../../../src/v2/navigation';

function NewPostAction() {
  const open = useFeature();
  return <HeaderAction label="New team post" icon="plus" onPress={() => open('compose', { kind: 'Post' })}/>;
}

export default function TeamStack() {
  return <TabStack title="Team" headerRight={() => <NewPostAction/>}/>;
}
