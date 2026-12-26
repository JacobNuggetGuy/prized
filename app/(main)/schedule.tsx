import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { coworkers, forms, shifts, useDemo, type FormKind } from '../../src/demo';
import { Icon } from '../../src/icons';
import { Badge, Card, Copy, Divider, Row, Screen, Section, Title, usePalette } from '../../src/ui';

const requestLinks = [
  { kind: 'time-off', icon: 'schedule' },
  { kind: 'availability', icon: 'clock' },
  { kind: 'swap', icon: 'replay' },
  { kind: 'meeting', icon: 'chat' },
] as const;

export default function Schedule() {
  const router = useRouter();
  const palette = usePalette();
  const { requests } = useDemo();
  const [selected, setSelected] = useState(0);
  const [roster, setRoster] = useState(false);
  const shift = shifts[selected];
  const scheduleRequests = requests.filter(({ kind }) => requestLinks.some((link) => link.kind === kind));

  function openRequest(kind: FormKind) {
    router.push({ pathname: '/request', params: { kind } });
  }

  return (
    <Screen>
      <Title title="Schedule" subtitle="May 18–24 · Waterfront" />
      <View style={{ flexDirection: 'row', gap: 7 }}>
        {shifts.map((day, index) => (
          <Pressable key={day.date} accessibilityRole="tab" accessibilityLabel={day.fullDate}
            aria-selected={index === selected}
            onPress={() => { setSelected(index); setRoster(false); }}
            style={{ flex: 1, minHeight: 66, borderRadius: 16, borderWidth: 1, gap: 4, justifyContent: 'center',
              alignItems: 'center', borderColor: index === selected ? palette.red : palette.border,
              backgroundColor: index === selected ? palette.rose : palette.card }}>
            <Copy kind="meta" color={index === selected ? palette.red : palette.muted}>{day.day}</Copy>
            <Copy kind="heading" color={index === selected ? palette.red : palette.text}>{day.date}</Copy>
          </Pressable>
        ))}
      </View>

      <Card style={{ padding: 17, gap: 12 }}>
        <Copy kind="eyebrow" color={palette.red}>{shift.fullDate.toUpperCase()}</Copy>
        <Copy kind="heading" heading style={{ fontSize: 29, lineHeight: 34 }}>{shift.time || 'No shift scheduled'}</Copy>
        {shift.time && (
          <>
            <Copy color={palette.muted}>{shift.area}</Copy>
            {shift.position ? <Badge accent>{shift.position}</Badge> :
              <Copy kind="meta" color={palette.muted}>Positions are assigned the morning of your shift.</Copy>}
            <Pressable accessibilityRole="button" aria-expanded={roster} onPress={() => setRoster(!roster)}
              style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="team" color={palette.red} />
              <Copy kind="label" style={{ flex: 1 }}>Who’s working</Copy>
              <Icon name={roster ? 'down' : 'chevron'} color={palette.muted} size={16} />
            </Pressable>
            {roster && <View style={{ gap: 8 }}>
              {coworkers.slice(0, selected % 2 === 0 ? 3 : 4).map((person) => (
                <Copy key={person.name} kind="meta" color={palette.muted}>{person.name} · {person.role}</Copy>
              ))}
            </View>}
          </>
        )}
      </Card>

      <Section title="Requests and meetings">
        <Card>
          {requestLinks.map((item, index) => (
            <View key={item.kind}>
              {index > 0 && <Divider />}
              <Row label={forms[item.kind].title} icon={item.icon} onPress={() => openRequest(item.kind)} />
            </View>
          ))}
        </Card>
        {scheduleRequests.length > 0 && <Card>
          {scheduleRequests.map((request, index) => (
            <View key={index}>
              {index > 0 && <Divider />}
              <Row label={forms[request.kind].title} detail={request.details} trailing={<Badge accent>Pending</Badge>} />
            </View>
          ))}
        </Card>}
      </Section>
    </Screen>
  );
}
