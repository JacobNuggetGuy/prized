import { useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { Badge, Button, Card, Copy, Divider, Row, Screen, TextButton, radius, space, usePalette } from '../ui';
import { Segments } from '../segments';
import { Icon } from '../icons';
import { Avatar, StatusNote } from '../v2/components';
import { areaNames, blockLabel, displayName, type Area, type ScheduleBlock } from '../v2/data';
import { draftRoster, editScheduleDay, makeId, roster, useV2 } from '../v2/state';
import { Empty, Feedback, PageTitle, ScheduleList, WeekStrip } from './layout';
import { boardAreas, PersonLine, personRows } from './roster-view';
import {
  breakStation, canEditPositions, defaultWindows, getLanes, intersection, overlap, resetWindow, selectedDate, stationGroups,
  vacantIntervals, type Range, type Station, type Window,
} from './model';
import { RosterImport } from './roster-import';
import { selectionHaptic, successHaptic } from '../haptics';

const views = ['Board', 'By person', 'Roster tools'] as const;
type BoardRow = { id: string; title: string; station?: Station; lanes?: ScheduleBlock[][] };
const windowLabel = (window: Window) => `${window.label} · ${blockLabel(window.start, window.end)}`;

export function SetupBoard() {
  const params = useLocalSearchParams<{ date?: string }>();
  const { data, update, storageError, whenSaved } = useV2(), router = useRouter(), p = usePalette();
  const [date, setDate] = useState(() => selectedDate(params.date));
  const [area, setArea] = useState<Area>('FOH');
  const [view, setView] = useState<typeof views[number]>('Board');
  const [windowKey, setWindowKey] = useState('afternoon');
  const [showWindows, setShowWindows] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const day = data.scheduleDays[date];
  const revision = useMemo(() => draftRoster(data, date), [data, date]);
  const windows = day?.windows ?? defaultWindows;
  const active = windows.find((item) => item.id === windowKey) ?? windows[0];
  const people = roster(data);
  const rows = useMemo<BoardRow[]>(() => stationGroups[area].flatMap(({ label, stations }) => [
    { id: label, title: label },
    ...stations.map((station) => ({ id: station.label, title: station.label, station, lanes: getLanes(revision.blocks, area, station) })),
  ]), [area, revision.blocks]);
  const byPerson = useMemo(() => personRows(revision, people, area, active), [revision, people, area, active]);

  if (!canEditPositions(data.mode)) return <Screen><StatusNote text="Position editing is available to managers and shift leads." icon="lock"/></Screen>;

  const placements = revision.blocks.filter((block) => block.area === area && overlap(block, active));
  const unassigned = byPerson.filter((entry) => !entry.placements.some((block) => block.position !== breakStation));
  const filled = rows.reduce((sum, row) => sum + (row.lanes?.filter((lane) => lane.some((b) => overlap(b, active))).length ?? 0), 0);
  const total = rows.reduce((sum, row) => sum + (row.station?.capacity ?? 0), 0);

  function changeDate(day: string) {
    setDate(day); setResetting(false); setFeedback('');
  }
  function selectWindow(id: string) {
    if (id !== active.id) selectionHaptic();
    setWindowKey(id); setResetting(false); setShowWindows(false);
  }
  function openPlacement(station: string, span: Range, slot?: number, existing?: ScheduleBlock, person?: string) {
    router.push({ pathname: '/setup-slot', params: {
      date, area, station, start: String(span.start), end: String(span.end), window: active.id,
      ...(slot === undefined ? {} : { slot: String(slot) }),
      ...(existing ? { blockId: existing.id } : {}),
      ...(person ? { person } : {}),
    } });
  }
  function editWindow(id?: string) {
    setShowWindows(false);
    router.push({ pathname: '/setup-window', params: { date, ...(id ? { id } : {}) }});
  }
  async function publish() {
    const changed = update((current) => editScheduleDay(current, date, (previous) => previous.draft ?
      { ...previous, published: previous.draft, publishedAt: new Date().toISOString(), draft: undefined } : previous));
    if (changed && await whenSaved()) {
      setFeedback('Published on this device. The employee roster shows these positions.');
      successHaptic();
    }
  }
  function reset() {
    update((current) => editScheduleDay(current, date, (previous) => ({
      ...previous, draft: resetWindow(draftRoster(current, date), area, active, makeId),
    })));
    setResetting(false); setFeedback('Positions in this area and time window were cleared from the draft.');
  }

  const header = <>
    <PageTitle title="Setup Board"/>
    <Segments options={views} value={view} onChange={setView}/>
    <WeekStrip date={date} onChange={changeDate}/>
    {view !== 'Roster tools' && <>
      <Segments options={boardAreas} value={area} onChange={(value) => { setArea(value); setResetting(false); }}/>
      <Card>
        <Row tabular label={active.label} detail={blockLabel(active.start, active.end)} icon="clock" expanded={showWindows} onPress={() => setShowWindows((open) => !open)}
          accessibilityLabel={`Time window, ${windowLabel(active)}`}
          trailing={<View style={{ flexDirection:'row', alignItems:'center', gap:space.sm }}>
            <Badge>{day?.draft ? 'Draft' : 'Published'}</Badge>
            <Icon name="down" color={p.muted} size={16}/>
          </View>}/>
        {showWindows && <>
          {windows.map((item) => <View key={item.id}><Divider/><Row tabular label={windowLabel(item)} selected={item.id === active.id}
            onPress={() => selectWindow(item.id)}/></View>)}
          <Divider/><Row label="Edit this time window" icon="edit" onPress={() => editWindow(active.id)}/>
          <Divider/><Row label="Add time window" icon="plus" onPress={() => editWindow()}/>
        </>}
      </Card>
      <View style={{ gap: space.sm }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.sm }}>
          <Copy kind="label" tabular>{view === 'Board' ? `${filled} of ${total} spots used` : `${byPerson.length} teammates`}</Copy>
          {view === 'Board' && <TextButton label="Reset this window" onPress={() => setResetting(!resetting)}/>}
        </View>
        {storageError && <Feedback tone="warning" message={storageError}/>}
        {feedback && !storageError && <Feedback message={feedback}/>}
        {resetting && <View style={{ backgroundColor: p.subtle, padding: space.md, borderRadius: radius.control, gap: space.sm }}>
          <Copy tabular>Clear {areaNames[area]} positions during {blockLabel(active.start, active.end)} in this draft?</Copy>
          <Button label="Clear positions" onPress={reset}/>
          <TextButton label="Cancel reset" onPress={() => setResetting(false)}/>
        </View>}
        {!!day?.draft && <Button label="Publish draft" icon="check" onPress={publish}/>}
      </View>
    </>}
  </>;

  if (view === 'Roster tools') return <Screen nativeHeader>{header}<RosterImport key={date} date={date} onDraft={() => setView('Board')}/></Screen>;
  if (view === 'By person') return <ScheduleList rows={byPerson} header={<>{header}
    {!byPerson.length && <Empty title="Nobody scheduled in this window" detail="Choose another department, date, or time window."/>}
  </>} render={({ item }) => <PersonLine entry={item}/>}/>;

  return <ScheduleList rows={rows} header={header}
    render={({ item }) => item.lanes ? <View style={{ marginBottom: space.md }}>
      <Card>
      <View style={{ paddingHorizontal: space.md, paddingVertical: space.md, backgroundColor: p.subtle }}>
        <Copy kind="label">{item.title}</Copy>
      </View>
      {item.lanes.map((lane, index) => {
        const booked = lane.filter((block) => overlap(block, active)).map((block) => ({ ...intersection(block, active), block }));
        const entries: (Range & { block?: ScheduleBlock })[] = [...vacantIntervals(lane, active), ...booked].sort((a,b) => a.start - b.start);
        return entries.map((entry) => {
          const block = entry.block;
          const person = people.find((member) => member.id === block?.person);
          const label = person ? displayName(person) : `Open spot ${index + 1}`;
          const time = blockLabel(entry.start, entry.end);
          return <View key={`${index}-${entry.start}`} style={{ backgroundColor: block ? p.rose : p.card }}>
            <Divider/>
            <Row tabular label={label} detail={time} icon={block ? undefined : 'plus'}
              trailing={person ? <Avatar person={person} size={32}/> : undefined}
              accessibilityLabel={`${label}, ${item.title}, ${time}`}
              onPress={() => openPlacement(item.title, entry, index, block)}/>
          </View>;
        });
      })}
      </Card>
    </View> : <View style={{flexDirection:'row',alignItems:'center',gap:space.sm,marginTop:space.section,marginBottom:space.md}}>
      <Icon name={area === 'BOH' ? 'baton' : 'schedule'} color={p.red} size={18}/>
      <Copy kind="heading" heading style={{flex:1}}>{item.title}</Copy>
    </View>}
    footer={<View style={{ gap: space.md }}>
      <Copy kind="heading" heading>Unpositioned</Copy>
      {unassigned.length ? unassigned.map((entry) => <Row tabular key={entry.id} label={displayName(entry.person)}
        detail={entry.shifts.map((shift) => blockLabel(shift.start, shift.end)).join(' · ')}
        onPress={() => openPlacement('', active, undefined, undefined, entry.id)}/>) :
        <Copy kind="meta" color={p.muted}>{byPerson.length ? 'Everyone in this area has a position.' : 'Nobody is scheduled in this area during this window.'}</Copy>}
      <Divider/>
      <Copy kind="heading" heading>Breaks</Copy>
      {placements.filter((block) => block.position === breakStation).map((block) => <Row tabular key={block.id}
        label={people.find((person) => person.id === block.person)?.first ?? 'Teammate'}
        detail={blockLabel(block.start, block.end)} onPress={() => openPlacement(breakStation, active, undefined, block)}/>)}
      <Row label="Add a break" icon="plus" onPress={() => openPlacement(breakStation, active)}/>
      <Copy kind="meta" color={p.muted}>{revision.source ? revision.source : 'On-device roster · Waterfront sample data'}</Copy>
    </View>}/>;
}
