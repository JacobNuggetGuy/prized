import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Badge, Button, Card, Copy, IconButton, Row, Section, Segments, TextButton, usePalette } from '../ui';
import { Sheet } from '../sheet';
import { Choice, Choices, Field, Message, StatusNote } from './components';
import { areaNames, areas, blockLabel, dateObject, dayLabel, displayName, eventKinds, positions, staffing,
  storeToday, timeLabel, offsetDate, type Area, type EventKind } from './data';
import { useFeature } from './navigation';
import { makeId, roster, scheduleBlocks, useV2 } from './state';

const hours=[480,600,720,840,960,1080,1200,1320];
function safeDate(value: unknown) {
  return typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(dateObject(value).getTime()) ? value : storeToday();
}

export function Roster() {
  const params=useLocalSearchParams<{date?:string}>();
  const date=safeDate(params.date);
  const {data}=useV2(),open=useFeature();
  const [area,setArea]=useState<Area>('FOH');
  const [start,setStart]=useState(840),[end,setEnd]=useState(1320);
  const scheduled=scheduleBlocks(data,date).filter((block)=>block.area===area&&block.start<end&&block.end>start);
  return <Sheet title="Who’s working" subtitle={dayLabel(date)}>
    <Segments options={areas} value={area} onChange={setArea}/>
    <Section title="Start time"><Choices>{hours.slice(0,-1).map((hour)=><Choice key={hour} label={timeLabel(hour)} selected={start===hour} onPress={()=>{setStart(hour);if(end<=hour)setEnd(hour+120);}}/>)}</Choices></Section>
    <Section title="End time"><Choices>{hours.filter((hour)=>hour>start).map((hour)=><Choice key={hour} label={timeLabel(hour)} selected={end===hour} onPress={()=>setEnd(hour)}/>)}</Choices></Section>
    <Section title={areaNames[area]}>
      {roster(data).filter((person)=>scheduled.some((block)=>block.person===person.id)).map((person)=><Card key={person.id}>
        <Row label={displayName(person)} icon="team" detail={scheduled.filter((block)=>block.person===person.id)
          .map((block)=>`${blockLabel(block.start,block.end)} · ${block.position}`).join('\n')}
          onPress={()=>open('person',{id:person.id})}/>
      </Card>)}
      {!scheduled.length&&<StatusNote text="Nobody is scheduled in this area during the selected hours." icon="clock"/>}
    </Section>
  </Sheet>;
}

export function ScheduleEditor() {
  const params=useLocalSearchParams<{date?:string}>();
  const [date,setDate]=useState(safeDate(params.date));
  const {data,update}=useV2();
  const people=roster(data);
  const [person,setPerson]=useState(people[0].id),[area,setArea]=useState<Area>('FOH');
  const [position,setPosition]=useState<string>(positions.FOH[0]);
  const [start,setStart]=useState(840),[message,setMessage]=useState('');
  const scheduled=scheduleBlocks(data,date).filter((block)=>block.person===person).sort((a,b)=>a.start-b.start);
  if (data.mode!=='manager') return <Sheet title="Schedule editor"><StatusNote text="Use the manager demo PIN to change sample positions." icon="lock"/></Sheet>;
  function save() {
    const existing=scheduled.find((block)=>block.start===start);
    const end=existing?.end??start+120;
    if(scheduled.some((block)=>block.id!==existing?.id&&block.start<end&&block.end>start)) {
      setMessage('This block overlaps an assignment. Replace or remove the existing block first.');return;
    }
    const id=existing?.id??makeId();
    update((current)=>({...current,assignments:{...current.assignments,[id]:{id,person,date,area,position,start,end}}}));
    setMessage('Sample assignment saved. Open Schedule or Who’s Working to see it.');
  }
  return <Sheet title="Edit assignments" subtitle={dayLabel(date)}>
    <StatusNote text="Sample positions. The live schedule publishing role and HotSchedules connection await Waterfront setup."/>
    <Choices><Choice label="Previous day" onPress={()=>setDate(offsetDate(date,-1))}/><Choice label="Today" onPress={()=>setDate(storeToday())}/><Choice label="Next day" onPress={()=>setDate(offsetDate(date,1))}/></Choices>
    <Section title="Teammate"><Choices>{people.map((member)=><Choice key={member.id} label={displayName(member)} selected={person===member.id} onPress={()=>setPerson(member.id)}/>)}</Choices></Section>
    <Section title="Current assignments">{scheduled.length?scheduled.map((block)=><Card key={block.id}>
      <Row label={block.position} detail={blockLabel(block.start,block.end)} onPress={()=>{setArea(block.area);setPosition(block.position);setStart(block.start);}} icon="schedule"/>
      <TextButton label={`Remove ${block.position} at ${timeLabel(block.start)}`} onPress={()=>{update((current)=>({...current,assignments:{...current.assignments,[block.id]:null}}));setMessage('Assignment removed.');}}/>
    </Card>):<StatusNote text="No current assignments for this day."/>}</Section>
    <Segments options={areas} value={area} onChange={(value)=>{setArea(value);setPosition(positions[value][0]);}}/>
    <Section title="Position"><Choices>{positions[area].map((name)=><Choice key={name} label={name} selected={position===name} onPress={()=>setPosition(name)}/>)}</Choices></Section>
    {!!staffing[position] && <StatusNote text={`Staffing suggestion · ${staffing[position]}`}/>}
    <Section title="Block starts"><Choices>{[...new Set([...hours.slice(0,-1),...scheduled.map((block)=>block.start)])].sort((a,b)=>a-b)
      .map((hour)=><Choice key={hour} label={timeLabel(hour)} selected={start===hour} onPress={()=>setStart(hour)}/>)}</Choices></Section>
    {message&&<Message text={message}/>}
    <Button label="Save demo assignment" onPress={save}/>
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
