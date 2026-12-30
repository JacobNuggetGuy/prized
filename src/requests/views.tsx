import { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { DateTimeField } from '../date-time-field';
import { Sheet } from '../sheet';
import { Badge, Button, Card, Copy, Divider, Row, Section, TextButton, space, usePalette } from '../ui';
import { Choice, Choices, Field, Message, StatusNote } from '../v2/components';
import { blockLabel, dayLabel, displayName, storeToday, timeLabel } from '../v2/data';
import { makeId, roster, useV2, type V2State } from '../v2/state';
import { readTime } from '../v2/assignments';
import { canEditPositions, isDate, overlap } from '../schedule/model';
import {
  availabilityStart, availabilitySummary, availableMinutes, closeMinute, dayProblem, days, fridayEvening, guidance,
  isFutureSlot, openMinute, type AvailabilityPlan, type Day, type DayAvailability, type MeetingSlot,
} from './model';

export function RequestGuide({ name }: { name: string }) {
  const p = usePalette(), guide = guidance[name];
  return guide ? <Card style={{ padding: space.md, gap: space.sm }}>
    <Copy kind="label">What to include</Copy>
    <Copy color={p.muted}>{guide.direction}</Copy>
    <Copy kind="meta" color={p.muted}>Example</Copy>
    <Copy kind="label">“{guide.example}”</Copy>
  </Card> : null;
}

export function RequestResult({ booked = false }: { booked?: boolean }) {
  return <>
    <Badge accent>{booked ? 'Booked' : 'Pending'}</Badge>
    <Copy kind="heading" heading>{booked ? 'Meeting booked' : 'Added to the leader inbox'}</Copy>
    <Copy>{booked ? 'Your selected time is reserved on this device.' : 'The request is available for review in the leader inbox on this device.'}</Copy>
  </>;
}

type DayDraft = { type: DayAvailability['type']; start: string; end: string; confirmed: boolean };
const allModes = ['All day','Set times','Not available'] as const;

export function AvailabilityRequest() {
  const {data, update} = useV2(), p = usePalette();
  const minimum = availabilityStart();
  const [effective,setEffective] = useState(minimum);
  const [weekly,setWeekly] = useState(() => Object.fromEntries(days.map((day) => [day, {
    type:'All day', start:timeLabel(day === 'Friday' ? fridayEvening : 960), end:timeLabel(closeMinute), confirmed:false,
  }])) as Record<Day,DayDraft>);
  const [reason,setReason] = useState('');
  const [explanation,setExplanation] = useState('');
  const [duration,setDuration] = useState<AvailabilityPlan['duration']>();
  const [until,setUntil] = useState('');
  const [acknowledged,setAcknowledged] = useState(false);
  const [sent,setSent] = useState(false);
  const requestId = useRef(makeId()).current;
  const [error,setError] = useState('');
  const approved = data.requests.find((item) => item.person === data.person.id && item.availability && item.status === 'Approved');
  const parsed = Object.fromEntries(days.map((day) => [day, {
    ...weekly[day], start: readTime(weekly[day].start, 960) ?? -1, end: readTime(weekly[day].end, closeMinute) ?? -1,
  }])) as AvailabilityPlan['days'];
  const count = days.filter((day) => parsed[day].confirmed).length;
  const sufficient = days.filter((day) => availableMinutes(parsed[day]) >= 300).length;
  function edit(day: Day, change: Partial<DayDraft>) {
    setWeekly((current) => ({ ...current, [day]: { ...current[day], ...change, confirmed: false } }));
    setError('');
  }
  function confirm(day: Day) {
    const invalid = dayProblem(day, parsed[day]);
    if (invalid) {setError(`${day} · ${invalid}`);return;}
    setWeekly((current) => ({ ...current, [day]: {...current[day], confirmed:true} }));
    setError('');
  }
  function send() {
    if (sent) return;
    if (!isDate(effective) || effective < minimum) { setError('Choose an effective date at least two weeks out.');return; }
    if (count !== days.length || sufficient < 3 || days.some((day) => dayProblem(day,parsed[day]))) {
      setError('Confirm all six days and include at least three days with five hours or more.');return;
    }
    if (!reason || (reason === 'Other' && !explanation.trim())) {setError('Choose a reason and explain if you select Other.');return;}
    if (!duration || (duration === 'Temporary' && (!isDate(until) || until < effective))) {setError('Choose a duration and a valid end date for temporary availability.');return;}
    if (!acknowledged) {setError('Acknowledge the staffing review before submitting.');return;}
    const plan:AvailabilityPlan = { effective, days:parsed, duration,
      reason:reason === 'Other' ? explanation.trim() : reason, ...(duration === 'Temporary' ? {until} : {}) };
    const id = requestId;
    if (update((state) => !state.mode || state.requests.some((request) => request.id === id) ? state : ({
      ...state, requests:[{id,person:state.person.id,kind:'Change availability',detail:availabilitySummary(plan),availability:plan,status:'Pending'},...state.requests],
    }))) setSent(true);
  }
  return <Sheet title="Change availability" cancel={!sent}>
    {sent ? <RequestResult/> : <>
      <RequestGuide name="Change availability"/>
      <Card>
        <Row label="Your name" detail={displayName(data.person)}/><Divider/>
        <Row label="Current availability" detail={approved?.detail ?? 'No approved availability on file yet.'}/>
      </Card>
      <DateTimeField mode="date" label="Effective date" value={effective} minimumDate={minimum} onChange={setEffective}
        note={`Two weeks’ notice · earliest ${dayLabel(minimum)}`}/>
      <Section title="New weekly availability">
        <Copy color={p.muted}>Confirm each day below. Waterfront is closed Sunday.</Copy>
        {days.map((day) => <Card key={day} style={{padding:space.md,gap:space.sm}}>
          <Copy kind="label" heading>{day}</Copy>
          {day === 'Saturday' ? <Copy kind="meta">All day · 6:00 AM–10:30 PM</Copy> : <Choices>
            {(day === 'Friday' ? allModes.slice(0,2) : allModes).map((type) => <Choice key={type} label={type}
              selected={weekly[day].type===type} onPress={() => edit(day,{type})}/>)}
          </Choices>}
          {day === 'Friday' && <Copy kind="meta" color={p.muted}>Friday evening must stay open in this walkthrough.</Copy>}
          {day !== 'Saturday' && weekly[day].type === 'Set times' && <>
            <DateTimeField label={`${day} from`} value={weekly[day].start} onChange={(start) => edit(day,{start})}/>
            <DateTimeField label={`${day} until`} value={weekly[day].end} onChange={(end) => edit(day,{end})}/>
          </>}
          <Button label={weekly[day].confirmed ? `${day} confirmed` : `Confirm ${day}`} icon="check"
            disabled={weekly[day].confirmed} secondary onPress={() => confirm(day)}/>
          {error.startsWith(day + ' ·') && <Message text={error}/>}
        </Card>)}
      </Section>
      <Section title="Reason"><Choices>{['Sports or extracurriculars','School schedule','Other'].map((item) =>
        <Choice key={item} label={item} selected={reason===item} onPress={() => setReason(item)}/>)}</Choices>
        {reason==='Other' && <Field label="Explain your reason" multiline value={explanation} maxLength={200} onChangeText={setExplanation}/>}
      </Section>
      <Section title="Duration"><Choices>{(['Indefinite','Temporary'] as const).map((item) =>
        <Choice key={item} label={item} selected={duration===item} onPress={() => setDuration(item)}/>)}</Choices>
        {duration==='Temporary' && <DateTimeField mode="date" label="Temporary availability ends" value={until}
          placeholder={effective} minimumDate={isDate(effective)?effective:minimum} onChange={setUntil}/>}
      </Section>
      <Pressable accessibilityRole="checkbox" accessibilityLabel="Acknowledge staffing review" accessibilityState={{checked:acknowledged}}
        onPress={() => setAcknowledged(!acknowledged)} style={({pressed}) => ({minHeight:44,padding:space.md,borderRadius:12,
          backgroundColor:pressed?p.pressed:acknowledged?p.rose:p.subtle})}>
        <Copy>{acknowledged ? '✓ ' : ''}I understand this request will be reviewed against staffing needs.</Copy>
      </Pressable>
      <Copy kind="meta" tabular color={sufficient<3?p.warning:p.muted}>{count} of 6 days confirmed · {sufficient} days with at least five hours</Copy>
      {error && !days.some((day)=>error.startsWith(day+' ·')) && <Message text={error}/>}
      <Button label="Submit availability request" icon="check" onPress={send}/>
    </>}
  </Sheet>;
}

function ownsOpening(data: V2State, slot: MeetingSlot) {
  return slot.leader === data.person.id && (!slot.leaderRole || slot.leaderRole === data.mode);
}

export function MeetingRequest() {
  const {data, update} = useV2(), p = usePalette();
  const [selected,setSelected] = useState('');
  const [suggest,setSuggest] = useState(false);
  const [note,setNote] = useState('');
  const [result,setResult] = useState<'booked'|'pending'>();
  const requestId = useRef(makeId()).current;
  const [error,setError] = useState('');
  const [add,setAdd] = useState(false);
  const [date,setDate] = useState(storeToday);
  const [startText,setStart] = useState('3:00 PM');
  const [endText,setEnd] = useState('3:20 PM');
  const people = roster(data);
  const canManage = canEditPositions(data.mode);
  const slots = data.meetingSlots.filter((slot) => !slot.bookedBy && !ownsOpening(data, slot) &&
    isFutureSlot(slot.date, slot.start)).sort((left,right) => left.date.localeCompare(right.date) || left.start-right.start);
  const slot = slots.find((item) => item.id === selected);
  const mine = data.meetingSlots.filter((item) => ownsOpening(data, item) && isFutureSlot(item.date,item.start));
  const nameOf = (id: string) => {const person=people.find((item)=>item.id===id); return person ? displayName(person) : 'Waterfront leader';};
  const hostName = (item: MeetingSlot) => item.leaderRole ? `${nameOf(item.leader)} · ${item.leaderRole === 'manager' ? 'Manager' : 'Shift lead'}` : nameOf(item.leader);
  const describe = (item: MeetingSlot) => `${dayLabel(item.date)} · ${blockLabel(item.start,item.end)}`;

  function postSlot() {
    const start = readTime(startText,900), end = readTime(endText,920);
    if (start===null || end===null || end<=start || !isFutureSlot(date,start)) {
      setError('Choose an upcoming date and an end time after the start.');return;
    }
    const id=makeId();
    const created = update((current) => (current.mode!=='manager' && current.mode!=='shift-lead') || current.meetingSlots.some((item) =>
      item.leader===current.person.id && item.date===date && overlap(item,{start,end})) ? current :
      ({...current,meetingSlots:[...current.meetingSlots,{id,leader:current.person.id,leaderRole:current.mode,date,start,end}]}));
    if (created) {setAdd(false);setError('');}
    else setError('You already have an opening or booking during that time.');
  }
  function send() {
    if (result || !note.trim()) {setError('Add a sentence about what you’d like to discuss.');return;}
    if (!suggest && !slot) {setError('Choose an open meeting time first.');return;}
    const id=requestId;
    const saved=update((current) => {
      if (!current.mode || current.requests.some((request) => request.id === id)) return current;
      const opening=slot && !suggest ? current.meetingSlots.find((item) => item.id===slot.id && !item.bookedBy &&
        !ownsOpening(current, item) && isFutureSlot(item.date,item.start)) : undefined;
      if (!suggest && !opening) return current;
      return {...current, meetingSlots:opening ? current.meetingSlots.map((item) => item.id===opening.id ?
        {...item,bookedBy:current.person.id} : item) : current.meetingSlots,
        requests:[{id,person:current.person.id,kind:'Meet with a leader',
          detail:opening ? `${hostName(opening)} · ${describe(opening)}\n${note.trim()}` : note.trim(),
          status:opening ? 'Approved' : 'Pending'},...current.requests]};
    });
    if (saved) setResult(suggest?'pending':'booked');
    else setError('That time is no longer available. Pick another opening.');
  }
  return <Sheet title="Meet with a leader" cancel={!result}>
    {result ? <RequestResult booked={result==='booked'}/> : <>
      <RequestGuide name="Meet with a leader"/>
      {canManage && <Section title="Your openings">
        {mine.map((item) => <Card key={item.id}><Row label={describe(item)} tabular detail={item.bookedBy ? `Booked by ${nameOf(item.bookedBy)}` : 'Open'}/>
          {!item.bookedBy && <Row label="Remove this opening" onPress={() => update((current) =>
            !canEditPositions(current.mode) ? current : ({...current, meetingSlots:current.meetingSlots.filter((entry) =>
              entry.id!==item.id || !!entry.bookedBy || !ownsOpening(current, entry))}))}/>}
        </Card>)}
        {add ? <Card style={{padding:space.md,gap:space.sm}}>
          <DateTimeField mode="date" label="Meeting date" value={date} minimumDate={storeToday()} onChange={setDate}/>
          <DateTimeField label="Starts at" value={startText} onChange={setStart}/>
          <DateTimeField label="Ends at" value={endText} onChange={setEnd}/>
          <Button label="Publish meeting time" onPress={postSlot}/>
          <TextButton label="Cancel opening" onPress={() => {setAdd(false);setError('');}}/>
        </Card> : <Button label="Open a meeting time" icon="plus" secondary onPress={() => {setAdd(true);setError('');}}/>}
      </Section>}
      <Section title="Open times">
        {slots.length ? <Card>{slots.map((item,index)=><View key={item.id}>
          {!!index && <Divider/>}
          <Row label={describe(item)} detail={hostName(item)} tabular selected={!suggest&&item.id===selected}
            trailing={!suggest&&item.id===selected ? <Badge accent>Selected</Badge> : undefined}
            onPress={() => {setSelected(item.id);setSuggest(false);setError('');}}/>
        </View>)}</Card> : <StatusNote text="No open times right now. You can request another time below." icon="clock"/>}
      </Section>
      <TextButton label={suggest?'Choose an open time':'Request another time'} onPress={() => {setSuggest(!suggest);setError('');}}/>
      {(slot || suggest) && <Card style={{padding:space.md,gap:space.sm}}>
        {!suggest && slot && <Copy kind="label" tabular>{describe(slot)} · {hostName(slot)}</Copy>}
        <Field label={suggest?'Preferred times and topic':'Meeting topic'} value={note} onChangeText={setNote}
          multiline maxLength={320} placeholder={suggest?'Tuesday after 3:30 PM or Thursday before my shift.':'I’d like feedback on my drive-through training.'}/>
        <Button label={suggest?'Send meeting request':'Book selected time'} icon="check" onPress={send}/>
      </Card>}
      {error && <Message text={error}/>}
    </>}
  </Sheet>;
}
