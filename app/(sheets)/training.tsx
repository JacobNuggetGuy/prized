import { useDemo } from '../../src/demo';
import { Sheet } from '../../src/sheet';
import { Badge, Button, Card, Copy, usePalette } from '../../src/ui';

export default function Training() {
  const { training, completeTraining } = useDemo();
  const palette = usePalette();
  return (
    <Sheet title="Training">
      <Card style={{ padding: 17, gap: 12 }}>
        <Badge accent>{training ? 'Completed' : 'Assigned'}</Badge>
        <Copy kind="heading" heading>Guest handoff refresher</Copy>
        <Copy color={palette.muted}>Confirm the guest’s name before handing off the order. Check that their drinks are included, then thank them before they leave.</Copy>
        <Button label={training ? 'Completed' : 'Mark complete'} icon="check" disabled={training} onPress={completeTraining} />
      </Card>
    </Sheet>
  );
}
