import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { Badge, Button, Card, Copy, IconButton, Row, Section, Segments, TextButton, usePalette } from '../ui';
import { Icon } from '../icons';
import { Sheet } from '../sheet';
import { Choice, Choices, Field, Message, StatusNote } from './components';
import { areaNames, areas, blockLabel, dateObject, dayLabel, displayName, eventKinds, positions, staffing,
  storeToday, timeLabel, offsetDate, startOfWeek, weekBlocks, type Area, type EventKind, type ScheduleBlock } from './data';
import { useFeature } from './navigation';
import { assignmentError, rangeAt, readTime, replaceAssignment, shiftRanges } from './assignments';
import { makeId, roster, scheduleBlocks, useV2 } from './state';

function safeDate(value: unknown) {
  return typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(dateObject(value).getTime()) ? value : storeToday();
}

const fieldRow: StyleProp<ViewStyle> = { flexDirection: 'row', gap: 10 };
const columns: StyleProp<ViewStyle> = { flex: 1, minWidth: 0 };

export function Roster() {
  const params = useLocalSearchParams<{ date?: string }>();
  const date = safeDate(params.date);
  const { data } = useV2(), open = useFeature();
  const [area, setArea] = useState<Area>('FOH');
  const [filter, setFilter] = useState(false);
  const [startText, setStartText] = useState('');
  const [endText, setEndText] = useState('');
  const [range, setRange] = useState<{ start: number; end: number } | null>(null);
  const [error, setError] = useState('');
  const scheduled = scheduleBlocks(data, date).filter((block) =>
    block.area === area && (!range || (block.start < range.end && block.end > range.start)));
  function applyFilter() {
    const start = readTime(startText, 840), end = readTime(endText, 1080);
    if (start === null || end === null || end <= start) {
      setError('Enter a start and a later end time.'); return;
    }
    setRange({ start, end }); setError(''); setFilter(false);
  }
  function toggleFilter() {
    setStartText(range ? timeLabel(range.start) : '');
    setEndText(range ? timeLabel(range.end) : '');
    setError(''); setFilter(!filter);
  }
  return <Sheet title="Who’s working" subtitle={dayLabel(date)}>
    <Segments options={areas} value={area} onChange={setArea}/>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
      <TextButton label={filter ? 'Hide time filter' : range ? blockLabel(range.start, range.end) : 'Filter by time'} onPress={toggleFilter}/>
      {range && <TextButton label="Clear time filter" onPress={() => { setRange(null); setFilter(false); }}/>}
    </View>
    {filter && <Card style={{ padding: 12, gap: 10 }}>
      <View style={fieldRow}>
        <View style={columns}><Field label="From" value={startText} onChangeText={setStartText} placeholder="2:00 PM" maxLength={12}/></View>
        <View style={columns}><Field label="To" value={endText} onChangeText={setEndText} placeholder="4:00 PM" maxLength={12}/></View>
      </View>
      {error && <Message text={error}/>}
      <Button label="Apply time filter" onPress={applyFilter}/>
    </Card>}
    <Section title={areaNames[area]}>
      {roster(data).filter((person) => scheduled.some((block) => block.person === person.id)).map((person) => <Card key={person.id}>
        <Row label={displayName(person)} icon="team" detail={scheduled.filter((block) => block.person === person.id)
          .map((block) => `${blockLabel(block.start, block.end)} · ${block.position}`).join('\n')}
          onPress={() => open('person', { id: person.id })}/>
      </Card>)}
      {!scheduled.length && <StatusNote text={range ? 'Nobody is scheduled in this area during the selected hours.' : 'Nobody is scheduled in this area for this date.'} icon="clock"/>}
    </Section>
  </Sheet>;
}

type AssignmentOption = { key: string; label: string; detail?: string };
function AssignmentDropdown({ label, value, options, expanded, onToggle, onSelect }: {
  label: string;
  value?: AssignmentOption;
  options: AssignmentOption[];
  expanded: boolean;
  onToggle: () => void;
  onSelect: (option: AssignmentOption) => void;
}) {
  const p = usePalette();
  return <View style={{ gap: 6 }}>
    <Copy kind="label">{label}</Copy>
    <Card>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}, ${value?.label ?? 'choose'}`}
        accessibilityState={{ expanded }} onPress={onToggle}
        style={({ pressed }) => ({ minHeight: 49, paddingHorizontal: 13, backgroundColor: pressed ? p.subtle : p.card,
          flexDirection: 'row', alignItems: 'center', gap: 10 })}>
        <Copy style={{ flex: 1 }} color={value ? p.text : p.muted}>{value?.label ?? `Choose a ${label.toLowerCase()}`}</Copy>
        <View style={{ transform: [{ rotate: expanded ? '-90deg' : '90deg' }] }}>
          <Icon name="chevron" size={17} color={p.red}/>
        </View>
      </Pressable>
      {expanded && options.map((option) => <Pressable key={option.key} accessibilityRole="button"
        accessibilityState={{ selected: option.key === value?.key }}
        accessibilityLabel={option.detail ? `${option.label}, ${option.detail}` : option.label} onPress={() => onSelect(option)}
        style={({ pressed }) => ({ minHeight: 48, justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 13,
          borderTopWidth: 1, borderTopColor: p.border, backgroundColor: pressed || option.key === value?.key ? p.rose : p.card })}>
        <Copy kind="label">{option.label}</Copy>
        {option.detail && <Copy kind="meta" color={p.muted}>{option.detail}</Copy>}
      </Pressable>)}
    </Card>
  </View>;
}

export function ScheduleEditor() {
  const params = useLocalSearchParams<{ date?: string }>();
  const { data, update } = useV2(), p = usePalette();
  const today = storeToday();
  const [date, setDate] = useState(() => {
    if (params.date) return safeDate(params.date);
    return dateObject(today).getUTCDay() === 0 ? offsetDate(today, 1) : today;
  });
  const [person, setPerson] = useState('');
  const [position, setPosition] = useState<AssignmentOption>();
  const [startText, setStartText] = useState('');
  const [endText, setEndText] = useState('');
  const [picker, setPicker] = useState<'person' | 'position'>();
  const [showAssignments, setShowAssignments] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<ScheduleBlock>();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const people = roster(data);
  const teammate = people.find((member) => member.id === person);
  const baseline = weekBlocks(startOfWeek(date), data.person.id, data.person.area).filter((block) => block.date === date);
  const rangesFor = (id: string) => shiftRanges(baseline.filter((block) => block.person === id));
  const ranges = rangesFor(person);
  const scheduled = scheduleBlocks(data, date).filter((block) => block.person === person);
  const personOptions = people.map((member) => ({ key: member.id, label: displayName(member),
    detail: rangesFor(member.id).map(({ start, end }) => blockLabel(start, end)).join(' · ') || 'Off this day' }));
  const positionOptions = [...new Set([teammate?.area ?? 'FOH', ...areas])].flatMap((area) =>
    positions[area].map((name) => ({ key: area, label: name, detail: areaNames[area] })))
    .map((option) => ({ ...option, key: `${option.key}|${option.label}` }));
  const start = readTime(startText, ranges[0]?.start ?? 840);
  const activeRange = start === null ? undefined : rangeAt(ranges, start);
  const end = readTime(endText, activeRange && start !== null ? Math.min(start + 120, activeRange.end) : ranges[0]?.end ?? 1080);
  if (data.mode !== 'manager') return <Sheet title="Edit positions"><StatusNote text="Use the manager demo PIN to change sample positions." icon="lock"/></Sheet>;

  function clearFeedback() { setMessage(''); setError(''); }
  function resetTime() { setStartText(''); setEndText(''); setSelectedBlock(undefined); }
  function changeDate(next: string) {
    setDate(next); setPicker(undefined); setShowAssignments(false); resetTime(); clearFeedback();
  }
  function choosePerson(option: AssignmentOption) {
    setPerson(option.key); setPicker(undefined); setPosition(undefined);
    setShowAssignments(false); resetTime(); clearFeedback();
  }
  function changeStart(value: string) {
    setStartText(value); clearFeedback();
    const nextStart = readTime(value, ranges[0]?.start ?? 840);
    const range = nextStart === null ? undefined : rangeAt(ranges, nextStart);
    setEndText(nextStart !== null && range ? timeLabel(Math.min(nextStart + 120, range.end)) : '');
  }
  function normalizeTime(value: number | null, setValue: (text: string) => void) {
    if (value !== null) setValue(timeLabel(value));
  }
  function save() {
    clearFeedback();
    if (!teammate || !position || !ranges.length) { setError('Choose a teammate with a shift and a position.'); return; }
    const invalid = assignmentError(ranges, start, end);
    if (invalid || start === null || end === null) { setError(invalid); return; }
    const area = position.key.split('|')[0] as Area;
    const next = { id: makeId(), person, date, area, position: position.label, start, end };
    update((current) => {
      const latest = scheduleBlocks(current, date).filter((block) => block.person === person);
      return { ...current, assignments: { ...current.assignments, ...replaceAssignment(latest, next, makeId) } };
    });
    setSelectedBlock(undefined);
    setMessage(`${displayName(teammate)} assigned to ${position.label}, ${blockLabel(start, end)}.`);
  }
  function openAssignment(block: ScheduleBlock) {
    setSelectedBlock(block);
    setPosition(positionOptions.find((option) => option.key === `${block.area}|${block.position}`));
    setStartText(timeLabel(block.start)); setEndText(timeLabel(block.end));
    setShowAssignments(false); setPicker(undefined); clearFeedback();
  }

  return <Sheet title="Edit positions" subtitle="Sample schedule">
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 7 }}>
      <IconButton label="Previous day" icon="back" onPress={() => changeDate(offsetDate(date, -1))}/>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Copy kind="label" style={{ textAlign: 'center' }}>{dayLabel(date)}</Copy>
      </View>
      {date !== today && <TextButton label="Today" onPress={() => changeDate(today)}/>}
      <IconButton label="Next day" icon="arrow" onPress={() => changeDate(offsetDate(date, 1))}/>
    </View>
    <View style={{ gap: 14 }}>
      <AssignmentDropdown label="Teammate" value={personOptions.find((option) => option.key === person)} options={personOptions}
        expanded={picker === 'person'} onToggle={() => setPicker(picker === 'person' ? undefined : 'person')} onSelect={choosePerson}/>
      {teammate && (ranges.length ? <>
        <Copy kind="meta" color={p.muted}>Scheduled shift · {ranges.map(({ start, end }) => blockLabel(start, end)).join(' · ')}</Copy>
        <AssignmentDropdown label="Position" value={position} options={positionOptions} expanded={picker === 'position'}
          onToggle={() => setPicker(picker === 'position' ? undefined : 'position')}
          onSelect={(option) => { setPosition(option); setPicker(undefined); clearFeedback(); }}/>
        {position && staffing[position.label] && <Copy kind="meta" color={p.muted}>Staffing · {staffing[position.label]}</Copy>}
        <View style={fieldRow}>
          <View style={columns}><Field label="Starts at" value={startText} onChangeText={changeStart} placeholder="2:00 PM"
            onBlur={() => normalizeTime(start, setStartText)} maxLength={12} /></View>
          <View style={columns}><Field label="Ends at" value={endText} onChangeText={(value) => { setEndText(value); clearFeedback(); }}
            onBlur={() => normalizeTime(end, setEndText)} placeholder="4:00 PM" maxLength={12} /></View>
        </View>
        <Copy kind="meta" color={p.muted}>{activeRange && start !== null && start + 120 > activeRange.end
          ? `Latest end time · ${timeLabel(activeRange.end)}` : 'Set a start time to fill in the next two hours.'}</Copy>
      </> : <StatusNote text="This teammate has no scheduled shift for this day." icon="clock"/>)}
    </View>
    {error && <Message text={error}/>}
    {message && <View role="status" accessibilityLiveRegion="polite"><StatusNote text={message} icon="check"/></View>}
    {ranges.length > 0 && <Button label="Save assignment" onPress={save} disabled={!position || !startText || !endText}/>}
    {selectedBlock && <TextButton label="Remove selected assignment" onPress={() => {
      update((current) => ({ ...current, assignments: { ...current.assignments, [selectedBlock.id]: null } }));
      resetTime(); clearFeedback(); setMessage('Assignment removed.');
    }}/>}
    {!!scheduled.length && <Card>
      <Row label={showAssignments ? 'Hide current assignments' : 'Current assignments'}
        detail={`${scheduled.length} ${scheduled.length === 1 ? 'position block' : 'position blocks'}`} icon="clock"
        onPress={() => { setPicker(undefined); setShowAssignments(!showAssignments); }}/>
      {showAssignments && scheduled.map((block) => <Row key={block.id} label={block.position}
        detail={blockLabel(block.start, block.end)} onPress={() => openAssignment(block)}/>)}
    </Card>}
  </Sheet>;
}

export function Calendar() {
  const {data,update}=useV2(),p=usePalette();
  const today=storeToday();
  const [date,setDate]=useState(today);
  const [kind,setKind]=useState<EventKind>('Employee event'),[title,setTitle]=useState(''),[adding,setAdding]=useState(false);
  const month=date.slice(0,7);
  const first=dateObject(month+'-01');
  const monthSize=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0,12)).getUTCDate();
  const monthEvents=data.events.filter((item)=>item.date.startsWith(month));
  function changeMonth(change:number) {
    const next=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+change,1,12));
    setDate(next.toISOString().slice(0,10));
  }
  const tint:Record<EventKind,string>={'Promotion':p.red,'Spirit night':'#795aa2','Employee event':'#28786a'};
  function save() {
    if(!title.trim()||data.mode!=='manager')return;
    const id=makeId();
    update((current)=>({...current,events:[...current.events,{id,date,kind,title:title.trim(),detail:'Added in the manager walkthrough.'}]}));
    setTitle('');setAdding(false);
  }
  return <Sheet title="Team calendar" subtitle="Waterfront · sample calendar">
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between'}}>
      <IconButton label="Previous month" icon="back" onPress={()=>changeMonth(-1)}/>
      <Copy kind="heading">{dayLabel(date,{month:'long',year:'numeric'})}</Copy>
      <IconButton label="Next month" icon="arrow" onPress={()=>changeMonth(1)}/>
    </View>
    {date!==today&&<TextButton label="Today" onPress={()=>setDate(today)}/>}
    <Card style={{padding:8,gap:8}}>
      <View style={{flexDirection:'row'}}>{['S','M','T','W','T','F','S'].map((label,i)=><View key={i} style={{flex:1,alignItems:'center'}}><Copy kind="meta" color={p.muted}>{label}</Copy></View>)}</View>
      <View style={{flexDirection:'row',flexWrap:'wrap'}}>
        {Array.from({length:first.getUTCDay()},(_,i)=><View key={`offset${i}`} style={{width:'14.28%'}}/>)}
        {Array.from({length:monthSize},(_,i)=>{
          const day=`${month}-${String(i+1).padStart(2,'0')}`,event=monthEvents.find((item)=>item.date===day);
          return <Pressable key={day} accessibilityRole="button" accessibilityLabel={dayLabel(day)} accessibilityState={{selected:day===date}}
            onPress={()=>setDate(day)} style={{width:'14.28%',minHeight:43,alignItems:'center',justifyContent:'center',gap:3,backgroundColor:day===date?p.rose:'transparent',borderRadius:8}}>
            <Copy kind="label" color={day===date?p.red:p.text}>{i+1}</Copy>
            {event&&<View style={{width:5,height:5,borderRadius:4,backgroundColor:tint[event.kind]}}/>}
          </Pressable>;
        })}
      </View>
    </Card>
    <Choices>{eventKinds.map((name)=><View key={name} style={{flexDirection:'row',alignItems:'center',gap:4,padding:5}}><View style={{width:8,height:8,borderRadius:5,backgroundColor:tint[name]}}/><Copy kind="meta">{name}</Copy></View>)}</Choices>
    <Section title={dayLabel(date)}>{monthEvents.some((item)=>item.date===date)?monthEvents.filter((item)=>item.date===date).map((item)=><Card key={item.id}>
      <Row label={item.title} detail={item.detail} icon="schedule" trailing={<Badge>{item.kind}</Badge>}/>
    </Card>):<StatusNote text="No events on this day." icon="schedule"/>}</Section>
    {data.mode==='manager'&&(adding?<>
      <Field label="Event title" value={title} onChangeText={setTitle} maxLength={80}/>
      <Choices>{eventKinds.map((item)=><Choice key={item} label={item} selected={item===kind} onPress={()=>setKind(item)}/>)}</Choices>
      <Button label="Save demo event" onPress={save} disabled={!title.trim()}/>
      <TextButton label="Cancel event" onPress={()=>setAdding(false)}/>
    </>:<Button label="Add demo event" icon="plus" onPress={()=>setAdding(true)}/>)}
    <StatusNote text="Interactive demo calendar. Waterfront’s live calendar hasn’t been connected."/>
  </Sheet>;
}
