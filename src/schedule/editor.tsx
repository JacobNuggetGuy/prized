import { useMemo, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Platform, View } from 'react-native';
import { Badge, Button, Card, Copy, Row, Screen, TextButton, space, usePalette } from '../ui';
import { Choice, Choices, Field, Message, StatusNote } from '../v2/components';
import { readTime } from '../v2/assignments';
import { areaNames, blockLabel, displayName, timeLabel, type Area, type ScheduleBlock } from '../v2/data';
import { draftRoster, editScheduleDay, makeId, roster, useV2 } from '../v2/state';
import { Empty, ScheduleList } from './layout';
import { SheetHeader } from '../sheet';
import {
  assignPlacement, breakStation, canEditPositions, defaultWindows, getLanes, intersection, overlap, removePlacement, selectedDate,
  stationGroups, type Range,
} from './model';

export function SlotEditor() {
  const params = useLocalSearchParams<{ date?: string; area?: Area; window?: string; station?: string; start?: string; end?: string;
    slot?: string; person?: string; blockId?: string }>();
  const { data, update } = useV2(), router = useRouter(), p = usePalette();
  const date = selectedDate(params.date);
  const area = params.area && Object.hasOwn(stationGroups, params.area) ? params.area : 'FOH';
  const revision = useMemo(() => draftRoster(data, date), [data, date]);
  const windows = data.scheduleDays[date]?.windows ?? defaultWindows;
  const active = windows.find((item) => item.id === params.window) ?? windows[0];
  const requested = { start: Number(params.start), end: Number(params.end) };
  const span = requested.start < requested.end && overlap(active, requested) ? intersection(active, requested) : active;
  const existing = revision.blocks.find((block) => block.id === params.blockId && block.area === area && overlap(block, active));
  const initialPerson = existing?.person ?? params.person;
  const [station, setStation] = useState(params.station ?? '');
  const [person, setPerson] = useState(initialPerson ?? '');
  const [both, setBoth] = useState(false);
  const [search, setSearch] = useState('');
  const [showStations, setShowStations] = useState(false);
  const [rating, setRating] = useState<number>();
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState('');
  const rangeFor = (id: string, value = span) => revision.shifts.find((shift) => shift.person === id && overlap(shift, value));
  const initialShift = initialPerson ? rangeFor(initialPerson) : undefined;
  const initialRange = initialShift ? intersection(initialShift, span) : undefined;
  const [startText, setStart] = useState(initialRange ? timeLabel(initialRange.start) : '');
  const [endText, setEnd] = useState(initialRange ? timeLabel(initialRange.end) : '');
  const people = roster(data);
  const picked = people.find((member) => member.id === person);
  const stations = stationGroups[area].flatMap((group) => group.stations);
  const fixedSlot = params.slot === undefined ? undefined : Number(params.slot);
  const matches = people.flatMap((member) => {
    const shift = rangeFor(member.id);
    if (!shift || (!both && shift.area !== area) || !displayName(member).toLowerCase().includes(search.trim().toLowerCase())) return [];
    const busy = revision.blocks.some((block) => block.person === member.id && overlap(block, span));
    return [{ id: member.id, member, shift, busy }];
  }).sort((left,right) => Number(left.busy) - Number(right.busy) || displayName(left.member).localeCompare(displayName(right.member)));
  const isBreak = station === breakStation;
  const selectedRating = rating ?? data.stationRatings[`${person}|${station}`] ?? 0;

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace('/setup');
  }
  function choosePerson(id: string) {
    const shift = rangeFor(id);
    if (!shift) return;
    const available = intersection(shift, span);
    setPerson(id); setRating(undefined); setError(''); setConfirmRemove(false);
    setStart(timeLabel(available.start));
    setEnd(timeLabel(isBreak ? Math.min(available.end, available.start + 30) : available.end));
    if (Platform.OS === 'ios') void Haptics.selectionAsync().catch(() => {});
  }
  function changeStart(text: string) {
    setStart(text); setError('');
    const start = readTime(text, span.start);
    const shift = start === null ? undefined : revision.shifts.find((item) => item.person === person && item.start <= start && start < item.end);
    if (start !== null && shift) {
      const end = Math.min(start + (isBreak ? 30 : 120), shift.end, active.end);
      if (end > start) setEnd(timeLabel(end));
    }
  }
  function save() {
    if (!canEditPositions(data.mode) || !picked || !station) return;
    const start = readTime(startText, span.start), end = readTime(endText, span.end);
    if (start === null || end === null) { setError('Enter a valid start and end time.'); return; }
    let failure = 'This assignment could not be saved.';
    const didSave = update((current) => {
      const latest = draftRoster(current, date);
      const currentWindows = current.scheduleDays[date]?.windows ?? defaultWindows;
      const selected = currentWindows.find((item) => item.id === active.id);
      if (!selected) { failure = 'This time window changed. Go back and reopen the assignment.'; return current; }
      const definition = stations.find((item) => item.label === station);
      const slot = fixedSlot ?? (definition ? getLanes(latest.blocks, area, definition)
        .findIndex((lane) => lane.every((item) => item.person === person || !overlap(item, { start, end }))) : undefined);
      if (slot !== undefined && slot < 0) { failure = 'No spots are open for these times. Choose another station or a shorter interval.'; return current; }
      const next: ScheduleBlock = { id: makeId(), person, date, area, position: station, start, end, slot };
      const result = assignPlacement(latest, selected, next, existing?.id, makeId);
      if ('error' in result) { failure = result.error; return current; }
      const changed = editScheduleDay(current, date, (day) => ({ ...day, draft: result.revision }));
      if (changed === current || rating === undefined || isBreak) return changed;
      return { ...changed, stationRatings: { ...changed.stationRatings, [`${person}|${station}`]: rating } };
    });
    if (!didSave) { setError(failure); return; }
    if (Platform.OS === 'ios') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    close();
  }
  function remove() {
    if (!existing) return;
    const changed = update((current) => editScheduleDay(current, date, (day) => ({
      ...day, draft: removePlacement(draftRoster(current, date), existing.id, active, makeId),
    })));
    if (changed) close();
  }

  if (!canEditPositions(data.mode)) return <Screen><StatusNote text="Position editing is available to managers and shift leads." icon="lock"/></Screen>;

  const selectedRanges = revision.shifts.filter((shift) => shift.person === person);
  return <>
    <SheetHeader title={station || 'Assign position'} dismissLabel="Close assignment" cancel fallBack="/setup"/>
    <ScheduleList rows={picked ? [] : matches} header={<>
    <Copy color={p.muted} tabular>{blockLabel(span.start, span.end)}</Copy>
    {!params.station && <Card>
      <Row label={station || 'Choose a station'} icon="schedule" onPress={() => setShowStations(!showStations)}/>
      {showStations && stations.map((item) => <Row key={item.label} label={item.label} selected={item.label === station}
        onPress={() => { setStation(item.label); setShowStations(false); setRating(undefined); setError(''); }}/>)}
    </Card>}
    {!picked ? <>
      <Field label="Search teammates" placeholder="Name" value={search} onChangeText={setSearch} autoCapitalize="none" returnKeyType="search" maxLength={50}/>
      <Choices><Choice label="Include both departments" selected={both} onPress={() => setBoth(!both)}/></Choices>
      {!matches.length && <Empty title="No eligible teammates" detail="Try a different search or include both departments."/>}
    </> : <>
      <Card>
        <Row tabular label={displayName(picked)} detail={selectedRanges.map((shift) => blockLabel(shift.start, shift.end)).join(' · ')} icon="team"
          onPress={() => { setPerson(''); setRating(undefined); setError(''); setConfirmRemove(false); }}/>
      </Card>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        <View style={{ flexGrow: 1, flexBasis: 128 }}><Field tabular label="Starts at" value={startText} onChangeText={changeStart} placeholder="2:00 PM" maxLength={12}/></View>
        <View style={{ flexGrow: 1, flexBasis: 128 }}><Field tabular label="Ends at" value={endText} onChangeText={(value) => { setEnd(value); setError(''); }}
          placeholder="4:00 PM" maxLength={12}/></View>
      </View>
      <TextButton label="Fit to this window" onPress={() => choosePerson(person)}/>
      {revision.blocks.some((block) => block.person === person && block.id !== existing?.id && overlap(block, span)) &&
        <Copy kind="meta" color={p.muted}>Saving replaces this teammate’s overlapping position and keeps the time around it.</Copy>}
      {!!station && !isBreak && <View style={{ gap: space.sm }}>
        <Copy kind="label">Station rating</Copy>
        <Copy kind="meta" color={p.muted}>Visible to leaders in this walkthrough.</Copy>
        <Choices>{[1,2,3,4,5].map((value) => <Choice key={value} label={String(value)} selected={selectedRating === value} onPress={() => setRating(value)}/>)}</Choices>
      </View>}
      {error && <Message text={error}/>}
      <Button label={isBreak ? 'Save break' : 'Save assignment'} icon="check" onPress={save} disabled={!station || !startText || !endText}/>
      {existing && (!confirmRemove ? <TextButton label="Remove from spot" onPress={() => setConfirmRemove(true)}/> :
        <><Copy>Remove this placement from the selected time window?</Copy>
          <Button secondary label="Confirm removal" onPress={remove}/>
          <TextButton label="Keep assignment" onPress={() => setConfirmRemove(false)}/></>)}
    </>}
  </>} render={({ item }) => <Row tabular label={displayName(item.member)}
    detail={`${blockLabel(item.shift.start, item.shift.end)} · ${areaNames[item.shift.area]}`}
    trailing={item.busy ? <Badge>Assigned</Badge> : undefined} onPress={() => choosePerson(item.id)}/>}/></>;
}

export function WindowEditor() {
  const params = useLocalSearchParams<{date?: string; id?: string}>();
  const { data, update } = useV2(), router = useRouter();
  const date = selectedDate(params.date);
  const windows = data.scheduleDays[date]?.windows ?? defaultWindows;
  const entry = windows.find((item) => item.id === params.id);
  const [name, setName] = useState(entry?.label ?? '');
  const [startText, setStart] = useState(entry ? timeLabel(entry.start) : '');
  const [endText, setEnd] = useState(entry ? timeLabel(entry.end) : '');
  const [error, setError] = useState('');
  function close() { if (router.canGoBack()) router.back(); else router.replace('/setup'); }
  if (!canEditPositions(data.mode)) return <Screen><StatusNote text="Time windows are available to managers and shift leads." icon="lock"/></Screen>;
  function save() {
    const start = readTime(startText, entry?.start ?? 840), end = readTime(endText, entry?.end ?? 960);
    if (!name.trim() || start === null || end === null || end <= start) { setError('Enter a window name and a valid time range.'); return; }
    const id = entry?.id ?? makeId();
    const changed = update((current) => editScheduleDay(current, date, (day) => {
      const others = (day.windows ?? defaultWindows).filter((item) => item.id !== id);
      if (others.length >= 12 || others.some((range) => overlap(range, { start, end }))) return day;
      return { ...day, windows: [...others, { id, label: name.trim(), start, end }].sort((a,b) => a.start - b.start) };
    }));
    if (changed) close();
    else setError('Choose an unused time range. A day can have up to 12 windows.');
  }
  return <Screen sheet nativeHeader>
    <SheetHeader title={entry ? 'Edit time window' : 'Add time window'} dismissLabel="Close time window" cancel fallBack="/setup"/>
    <Field label="Window name" value={name} onChangeText={setName} maxLength={30} placeholder="Dinner"/>
    <Field tabular label="Starts at" value={startText} onChangeText={setStart} maxLength={12} placeholder="4:00 PM"/>
    <Field tabular label="Ends at" value={endText} onChangeText={setEnd} maxLength={12} placeholder="6:00 PM"/>
    {error && <Message text={error}/>}
    <Button label="Save time window" icon="check" onPress={save}/>
  </Screen>;
}
