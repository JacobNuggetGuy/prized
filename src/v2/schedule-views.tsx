import { useState } from 'react';
import { Pressable, View, type ColorValue } from 'react-native';
import { Badge, Button, Card, Copy, IconButton, Row, Section, TextButton, usePalette } from '../ui';
import { Sheet } from '../sheet';
import { Choice, Choices, Field, StatusNote } from './components';
import { dateObject, dayLabel, eventKinds, storeToday, type EventKind } from './data';
import { makeId, useV2 } from './state';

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
  const tint:Record<EventKind,ColorValue>={'Promotion':p.red,'Spirit night':'#795aa2','Employee event':'#28786a'};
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
