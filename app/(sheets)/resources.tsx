import { useRouter } from 'expo-router';
import { Sheet } from '../../src/sheet';
import { Card, Divider, Row, Section } from '../../src/ui';

export default function Resources() {
  const router = useRouter();
  return (
    <Sheet title="Forms and policies">
      <Section title="Work requests">
        <Card>
          <Row label="Request time off" icon="schedule" onPress={() => router.push({ pathname: '/request', params: { kind: 'time-off' } })} />
          <Divider />
          <Row label="Change availability" icon="clock" onPress={() => router.push({ pathname: '/request', params: { kind: 'availability' } })} />
          <Divider />
          <Row label="Meet with a leader" icon="chat" onPress={() => router.push({ pathname: '/request', params: { kind: 'meeting' } })} />
        </Card>
      </Section>
      <Section title="Reference">
        <Card>
          <Row label="Team calendar" detail="Store events and promotions · planned" icon="schedule" />
          <Divider />
          <Row label="Policies and employee documents" detail="Store documents · awaiting owner setup" icon="document" />
        </Card>
      </Section>
    </Sheet>
  );
}
