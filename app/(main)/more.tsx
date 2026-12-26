import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useDemo } from '../../src/demo';
import { Badge, Card, Divider, Row, Screen, Section, Segments, Title } from '../../src/ui';

const appearances = ['System', 'Light', 'Dark'] as const;

export default function More() {
  const router = useRouter();
  const { appearance, setAppearance, balance, leader, training, restart } = useDemo();
  const selected = appearances.find((option) => option.toLowerCase() === appearance) ?? 'System';

  return (
    <Screen>
      <Title title="More" />
      <Section title="Your Prized">
        <Card>
          <Row label="My profile" detail="Stats, badges, and private records" icon="prized" onPress={() => router.push('/profile')} />
          <Divider />
          <Row label="Moolah shop" detail={`${balance} Moolah available`} icon="bag" onPress={() => router.push('/rewards')} />
          <Divider />
          <Row label="Training" detail={training ? 'Guest handoff refresher completed' : 'Guest handoff refresher'} icon="book"
            onPress={() => router.push('/training')} />
        </Card>
      </Section>
      <Section title="Work resources">
        <Card>
          <Row label="Forms and policies" detail="Employee documents and common requests" icon="document" onPress={() => router.push('/resources')} />
          <Divider />
          <Row label="Leadership preview" detail={leader ? 'Sample leader workspace' : 'Explore the sample leader role'}
            icon="lock" onPress={() => router.push('/leadership')} />
        </Card>
      </Section>
      <Section title="Appearance">
        <Segments options={appearances} value={selected} onChange={(option) => setAppearance(
          option === 'Dark' ? 'dark' : option === 'Light' ? 'light' : 'system',
        )} />
      </Section>
      <Section title="Owner walkthrough">
        <View style={{ gap: 9 }}>
          <Card><Row label="Restart demo" detail="Reset sample activity and meet Rosie again" icon="replay" onPress={restart} /></Card>
          <Badge>Fictional store activity</Badge>
        </View>
      </Section>
    </Screen>
  );
}
