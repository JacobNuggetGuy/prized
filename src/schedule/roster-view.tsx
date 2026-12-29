import { useMemo, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, Copy, Divider, Row, TextButton, space, usePalette } from '../ui';
import { Segments } from '../segments';
import { Avatar, Field, Message } from '../v2/components';
import { readTime } from '../v2/assignments';
import { displayName, blockLabel, dayLabel, type Area } from '../v2/data';
import { publishedRoster, roster, useV2 } from '../v2/state';
import { Empty, PageTitle, ScheduleList, WeekStrip } from './layout';
import { selectedDate, type Range, type Revision } from './model';
import { useFeature } from '../v2/navigation';

const filters = ['All', 'FOH', 'BOH', 'Leadership'] as const;
type Filter = typeof filters[number];

export function personRows(revision: Revision, people: ReturnType<typeof roster>, filter: Filter, span?: Range) {
  const touches = (item: Range) => !span || (item.start < span.end && item.end > span.start);
  return people.flatMap((person) => {
    const shifts = revision.shifts.filter((s) => s.person === person.id && touches(s));
    const placements = revision.blocks.filter((b) => b.person === person.id && touches(b))
      .sort((a,b) => a.start - b.start);
    if (!shifts.length || (filter !== 'All' && !shifts.some((s) => s.area === filter) && !placements.some((b) => b.area === filter))) return [];
    return [{ id: person.id, person, shifts, placements }];
  });
}

export function PersonLine({ entry, onPress }: { entry: ReturnType<typeof personRows>[number]; onPress?: () => void }) {
  const p = usePalette();
  return <View style={{ paddingBottom: space.sm }}>
    <Row tabular label={displayName(entry.person)} detail={entry.shifts.map((shift) => blockLabel(shift.start, shift.end)).join(' · ')}
      trailing={<Avatar person={entry.person} size={36}/>} onPress={onPress}/>
    <View style={{ paddingHorizontal: space.md, paddingBottom: space.sm, gap: space.xs }}>
      {entry.placements.length ? entry.placements.map((block) => <Copy key={block.id} kind="meta" tabular color={p.muted}>
        {blockLabel(block.start, block.end)} · {block.position}
      </Copy>) : <Copy kind="meta" color={p.muted}>Position pending</Copy>}
    </View>
    <Divider/>
  </View>;
}

export function EmployeeRoster() {
  const params = useLocalSearchParams<{ date?: string }>();
  const { data } = useV2(), p = usePalette(), open = useFeature();
  const [date, setDate] = useState(() => selectedDate(params.date));
  const [filter, setFilter] = useState<Filter>('All');
  const [timeFilter, setTimeFilter] = useState<Range>();
  const [editingTime, setEditingTime] = useState(false);
  const [startText, setStart] = useState('');
  const [endText, setEnd] = useState('');
  const [error, setError] = useState('');
  const rows = useMemo(() => personRows(publishedRoster(data, date), roster(data), filter, timeFilter), [data, date, filter, timeFilter]);
  const stamp = data.scheduleDays[date]?.publishedAt;
  function applyTime() {
    const start = readTime(startText, 840), end = readTime(endText, 1080);
    if (start === null || end === null || end <= start) { setError('Enter a start time and a later end time.'); return; }
    setTimeFilter({ start, end }); setEditingTime(false); setError('');
  }
  return <ScheduleList rows={rows} header={<>
    <PageTitle title="Who’s working"/>
    <WeekStrip date={date} onChange={setDate}/>
    <Segments options={filters} value={filter} onChange={setFilter}/>
    <View style={{ flexDirection: 'row', gap: space.inset, flexWrap: 'wrap' }}>
      <TextButton tabular label={editingTime ? 'Hide time filter' : timeFilter ? blockLabel(timeFilter.start, timeFilter.end) : 'Filter by time'}
        onPress={() => { setEditingTime(!editingTime); setError(''); }}/>
      {!!timeFilter && <TextButton label="Clear time filter" onPress={() => { setTimeFilter(undefined); setEditingTime(false); setError(''); }}/>}
    </View>
    {editingTime && <Card style={{ padding: space.md, gap: space.md }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        <View style={{ flexGrow: 1, flexBasis: 128 }}><Field tabular label="From" value={startText} onChangeText={setStart} placeholder="2:00 PM" maxLength={12}/></View>
        <View style={{ flexGrow: 1, flexBasis: 128 }}><Field tabular label="To" value={endText} onChangeText={setEnd} placeholder="4:00 PM" maxLength={12}/></View>
      </View>
      {error && <Message text={error}/>}
      <Button label="Apply time filter" onPress={applyTime}/>
    </Card>}
    <View style={{ gap: space.xs }}>
      <Copy kind="heading" heading>{dayLabel(date)}</Copy>
      <Copy kind="meta" color={p.muted} tabular>{rows.length} scheduled · {stamp ? 'Published roster' : 'Sample roster'}</Copy>
    </View>
    {rows.length === 0 && <Empty title="No teammates scheduled here" detail={timeFilter ? 'Clear the time filter or choose another window.' : 'Try another day or choose All to see every department.'}/>}
  </>} render={({ item }) => <PersonLine entry={item} onPress={() => open('person', { id: item.id })}/>}/>;
}

export const boardAreas: readonly Area[] = ['FOH', 'BOH', 'Leadership'];
