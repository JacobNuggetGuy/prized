import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Badge, Card, Copy, Divider, IconButton, Row, Screen, Section, space, usePalette } from '../../src/ui';
import { Lead, StatusNote } from '../../src/v2/components';
import { areaNames, blockLabel, dayLabel, storeToday } from '../../src/v2/data';
import { useFeature } from '../../src/v2/navigation';
import { publishedRoster, useV2 } from '../../src/v2/state';
import { WeekStrip } from '../../src/schedule/layout';
import { canEditPositions, isDate } from '../../src/schedule/model';

export default function Schedule() {
  const p = usePalette(), { data } = useV2(), router = useRouter(), open = useFeature();
  const { date: requestedDate } = useLocalSearchParams<{ date?: string }>();
  const [date, setDate] = useState(storeToday);
  useEffect(() => { if (isDate(requestedDate)) setDate(requestedDate); }, [requestedDate]);
  const published = publishedRoster(data, date);
  const blocks = published.blocks.filter((block) => block.person === data.person.id).sort((a,b) => a.start - b.start);
  const shifts = published.shifts.filter((shift) => shift.person === data.person.id);
  const requests = data.requests.filter((request) => request.person === data.person.id);

  return <Screen>
    <Lead title="Schedule" action={<IconButton label="Team calendar" icon="schedule" onPress={() => open('calendar')}/>}/>
    <WeekStrip date={date} onChange={setDate}/>
    <Section title={dayLabel(date)}>
      <Card>
        {!shifts.length && !blocks.length && <Row label="No shift scheduled" detail="Choose another day to see your shift." icon="clock"/>}
        {!!shifts.length && <Row label="Your shift" detail={shifts.map((shift) => blockLabel(shift.start, shift.end)).join(' · ')} icon="clock"/>}
        {!!shifts.length && !blocks.length && <><Divider/><Row label="Position pending" detail="Check back when positions are posted."/></>}
        {blocks.map((block) => <View key={block.id}><Divider/>
          <Row label={block.position} detail={`${blockLabel(block.start, block.end)} · ${areaNames[block.area]}`}/>
        </View>)}
      </Card>
      <Card>
        <Row label="Who’s working" detail="Browse the team’s shifts and positions" icon="team" onPress={() => open('roster', { date })}/>
        {canEditPositions(data.mode) && <><Divider/><Row label="Setup Board" detail="Edit stations and time windows" icon="edit"
          onPress={() => open('schedule-editor', { date })}/></>}
      </Card>
    </Section>
    <Section title="Requests and meetings">
      <Card>
        <Row label="Request time off" icon="schedule" onPress={() => router.push({ pathname: '/request', params: { kind: 'time-off' } })}/>
        <Divider/><Row label="Change availability" icon="clock" onPress={() => router.push({ pathname: '/request', params: { kind: 'availability' } })}/>
        <Divider/><Row label="Request a shift swap" icon="replay" onPress={() => router.push({ pathname: '/request', params: { kind: 'swap' } })}/>
        <Divider/><Row label="Meet with a leader" icon="chat" onPress={() => router.push({ pathname: '/request', params: { kind: 'meeting' } })}/>
      </Card>
      {!!requests.length && <View style={{ gap: space.sm }}>{requests.map((request) => <Card key={request.id}>
        <Row label={request.kind} detail={request.detail} trailing={<Badge>{request.status}</Badge>}/>
      </Card>)}</View>}
    </Section>
    <StatusNote text="On-device schedule walkthrough. Live scheduling and calendar sync await Waterfront setup." icon="schedule"/>
  </Screen>;
}
