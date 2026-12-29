import { HeaderAction, TabStack } from '../../../src/tab-stack';
import { useFeature } from '../../../src/v2/navigation';

function CalendarAction() {
  const open = useFeature();
  return <HeaderAction label="Team calendar" icon="schedule" onPress={() => open('calendar')}/>;
}

export default function ScheduleStack() {
  return <TabStack title="Schedule" headerRight={() => <CalendarAction/>}/>;
}
