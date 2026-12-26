import { useDemo } from '../../src/demo';
import { Sheet } from '../../src/sheet';
import { Badge, Button, Card, Copy, Divider, Row, Section, usePalette } from '../../src/ui';

export default function Leadership() {
  const { leader, setLeader, requests, tasks, training } = useDemo();
  const palette = usePalette();
  const count = requests.filter((item) => item.kind !== 'post' && item.kind !== 'shout-out').length;
  return (
    <Sheet title="Leadership">
      <Badge accent>Sample leader view</Badge>
      {!leader ? (
        <Card style={{ padding: 16, gap: 12 }}>
          <Copy kind="heading" heading>Preview the shift dashboard</Copy>
          <Copy color={palette.muted}>See how requests, checklist progress, and training could appear together for a leader.</Copy>
          <Button label="Enter leader preview" onPress={() => setLeader(true)} icon="arrow" />
        </Card>
      ) : (
        <>
          <Section title="Shift overview">
            <Card>
              <Row label="Requests to review" detail={`${count} submitted in this demo`} icon="document" />
              <Divider />
              <Row label="Tasks checked off" detail={String(Object.values(tasks).filter(Boolean).length)} icon="baton" />
              <Divider />
              <Row label="Assigned training" detail={training ? 'Refresher completed' : 'Refresher in progress'} icon="book" />
            </Card>
          </Section>
          <Button label="Exit leader preview" onPress={() => setLeader(false)} secondary />
        </>
      )}
    </Sheet>
  );
}
