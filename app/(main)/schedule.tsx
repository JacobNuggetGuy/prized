import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Badge, Card, Copy, Divider, IconButton, Row, Screen, Section, TextButton, usePalette } from '../../src/ui';
import { Choice, Choices, Lead, StatusNote } from '../../src/v2/components';
import { areaNames, blockLabel, dayLabel, offsetDate, startOfWeek, storeToday } from '../../src/v2/data';
import { useFeature } from '../../src/v2/navigation';
import { scheduleBlocks, useV2 } from '../../src/v2/state';

export default function Schedule() {
  const p=usePalette(), {data}=useV2(), router=useRouter(), open=useFeature();
  const today = storeToday();
  const {date: requestedDate}=useLocalSearchParams<{date?:string}>();
  const [date,setDate]=useState(today);
  useEffect(()=>{if(typeof requestedDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(requestedDate))setDate(requestedDate);},[requestedDate]);
  const week=startOfWeek(date);
  const blocks=scheduleBlocks(data,date).filter((block)=>block.person===data.person.id);
  const requests=data.requests.filter((request)=>request.person===data.person.id);

  return <Screen>
    <Lead eyebrow="WATERFRONT" title="Schedule" action={<IconButton label="Team calendar" icon="schedule" onPress={()=>open('calendar')}/>}>
      <Copy color={p.muted}>Your shifts and position changes.</Copy>
    </Lead>
    {data.mode==='manager'&&<Card><Row label="Edit positions" detail={dayLabel(date)} icon="settings" onPress={()=>open('schedule-editor',{date})}/></Card>}
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:6}}>
      <IconButton label="Previous week" icon="back" onPress={()=>setDate(offsetDate(date,-7))}/>
      <Copy kind="label" style={{flex:1,textAlign:'center'}}>
        {dayLabel(week,{month:'short',day:'numeric'})}–{dayLabel(offsetDate(week,6),{month:'short',day:'numeric'})}
      </Copy>
      {week!==startOfWeek(today) && <TextButton label="Today" onPress={()=>setDate(today)}/>}
      <IconButton label="Next week" icon="arrow" onPress={()=>setDate(offsetDate(date,7))}/>
    </View>
    <Choices>{Array.from({length:7},(_,i)=>{
      const day=offsetDate(week,i);
      return <Choice key={day} label={dayLabel(day,{weekday:'short',day:'numeric'})} selected={date===day} onPress={()=>setDate(day)}/>;
    })}</Choices>
    <Section title={dayLabel(date)}>
      <Card>
        {blocks.length===0 ? <Row label="No shift scheduled" detail="Choose another day to see assignments." icon="clock"/> :
          blocks.map((block,i)=>block && <View key={block.id}>
            {i>0&&<Divider/>}
            <Row label={block.position} detail={`${blockLabel(block.start,block.end)} · ${areaNames[block.area]}`} icon="clock"/>
          </View>)}
        <Divider/>
        <Row label="Who’s working" detail="Front of House, Back of House and Leadership" icon="team" onPress={()=>open('roster',{date})}/>
      </Card>
    </Section>
    <Section title="Requests and meetings">
      <Card>
        <Row label="Request time off" icon="schedule" onPress={()=>router.push({pathname:'/request',params:{kind:'time-off'}})}/>
        <Divider/><Row label="Change availability" icon="clock" onPress={()=>router.push({pathname:'/request',params:{kind:'availability'}})}/>
        <Divider/><Row label="Request a shift swap" icon="replay" onPress={()=>router.push({pathname:'/request',params:{kind:'swap'}})}/>
        <Divider/><Row label="Meet with a leader" icon="chat" onPress={()=>router.push({pathname:'/request',params:{kind:'meeting'}})}/>
      </Card>
      {!!requests.length&&<Card>{requests.map((request)=><Row key={request.id} label={request.kind} detail={request.detail} trailing={<Badge>{request.status}</Badge>}/>)}</Card>}
    </Section>
    <StatusNote text="Demo schedule · editable sample shifts. Live HotSchedules and calendar sync are pending operator setup." icon="schedule"/>
  </Screen>;
}
