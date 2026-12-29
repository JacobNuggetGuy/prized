import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Pressable, View } from 'react-native';
import { useDemo } from '../../src/demo';
import { Icon } from '../../src/icons';
import { Brand, Card, Copy, Divider, Row, Screen, Section, TextButton, usePalette } from '../../src/ui';
import { Avatar, Lead } from '../../src/v2/components';
import { areaNames, blockLabel, dayLabel, displayName, offsetDate, storeToday, team } from '../../src/v2/data';
import { useFeature } from '../../src/v2/navigation';
import { canEditPositions } from '../../src/schedule/model';
import { publishedRoster, roster, useV2, wallet } from '../../src/v2/state';

export default function Today() {
  const router=useRouter(), open=useFeature(), p=usePalette(), {data}=useV2(), demo=useDemo();
  const [index,setIndex]=useState(0),[motion,setMotion]=useState(false);
  const today=storeToday();
  const highlights=data.feed.filter((post)=>post.type==='Shout-out');
  const spotlight=team[3];
  const notice=data.feed.find((post)=>post.type==='Announcement');
  const upcoming=Array.from({length:7},(_,index)=>offsetDate(today,index))
    .map((date)=>({date,roster:publishedRoster(data,date)}))
    .map(({date,roster})=>({date,shifts:roster.shifts.filter((shift)=>shift.person===data.person.id),
      blocks:roster.blocks.filter((block)=>block.person===data.person.id).sort((a,b)=>a.start-b.start)}))
    .find((day)=>day.shifts.length>0 || day.blocks.length>0);
  const first=upcoming?.blocks[0];
  const starts=upcoming?.shifts[0]?.start??first?.start, ends=upcoming?.shifts.at(-1)?.end??upcoming?.blocks.at(-1)?.end;
  const canEdit=canEditPositions(data.mode);
  const highlighted=highlights[index%Math.max(highlights.length,1)];
  const people=roster(data);
  const shoutName=people.find((person)=>person.id===highlighted?.recipient);
  const pendingRequests=data.requests.filter((request)=>request.status==='Pending').length;
  useEffect(()=>{
    let live=true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced)=>{if(live)setMotion(!reduced);});
    const subscription=AccessibilityInfo.addEventListener('reduceMotionChanged',(reduced)=>setMotion(!reduced));
    return ()=>{live=false;subscription.remove();};
  },[]);
  useEffect(()=>{
    if(!motion || highlights.length<2) return;
    const timer=setInterval(()=>setIndex((value)=>value+1),4000);
    return ()=>clearInterval(timer);
  },[motion,highlights.length]);

  return <Screen refreshable>
    <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}>
      <Brand/>
      <Pressable onPress={()=>router.push('/rewards')} accessibilityRole="button" accessibilityLabel={`Shop, ${wallet(data)} Moolah`}
        style={{backgroundColor:p.rose,paddingHorizontal:11,minHeight:44,justifyContent:'center',borderRadius:18}}>
        <Copy kind="meta" color={p.red}>{wallet(data)} Moolah</Copy>
      </Pressable>
    </View>
    <Lead eyebrow={dayLabel(today).toUpperCase()} title={`Hey, ${data.person.first}.`}>
      <Copy color={p.muted}>{canEdit?'Here’s what needs your attention at Waterfront.':'Here’s what’s happening at Waterfront.'}</Copy>
    </Lead>
    {canEdit && <Section title="Manage the shift">
      <Card>
        <Row label="Setup Board" detail="Edit positions and time windows" icon="edit" onPress={()=>open('schedule-editor')}/>
        {data.mode==='manager' && <><Divider/>
          <Row label="Leader inbox" detail={pendingRequests ? `${pendingRequests} ${pendingRequests===1?'request':'requests'} to review` : 'You’re caught up'}
            icon="chat" onPress={()=>open('inbox')}/></>}
      </Card>
      {data.mode==='manager' && <TextButton label="All leader tools" onPress={()=>router.push('/leadership')}/>}
    </Section>}
    <Pressable accessibilityRole="button" accessibilityLabel="View today’s schedule" onPress={()=>router.navigate({pathname:'/schedule',params:{date:upcoming?.date??today}})}
      style={({pressed})=>({backgroundColor:'#741d3f',borderRadius:26,padding:20,gap:12,overflow:'hidden',opacity:pressed?.83:1})}>
      <Copy kind="eyebrow" color="#ffd6e3">{upcoming?.date===today?'YOUR SHIFT':upcoming? dayLabel(upcoming.date).toUpperCase():'SCHEDULE'}</Copy>
      <Copy kind="heading" color="#ffffff" style={{fontSize:29,lineHeight:36}}>{starts!==undefined && ends!==undefined?blockLabel(starts,ends):'No shift on the board'}</Copy>
      <Copy kind="label" color="#fff1f4">{first?`${areaNames[first.area]} · ${first.position} first`:upcoming?'Position pending':'Open Schedule to see the week.'}</Copy>
      <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
        <Copy kind="meta" color="#fff1f4">View position changes</Copy><Icon name="arrow" color="#ffffff"/>
      </View>
    </Pressable>
    <Card style={{padding:9,flexDirection:'row',alignItems:'center',gap:8}}>
      <Pressable accessibilityRole="button" accessibilityLabel="Open Team Highlight, Noah" onPress={()=>open('person',{id:spotlight.id})} style={{width:49,alignItems:'center',gap:2}}>
        <Avatar person={spotlight} size={32}/>
        <Copy kind="meta" style={{fontSize:10}}>Highlight</Copy>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Open all shout-outs" onPress={()=>open('shoutouts')}
        style={{minHeight:48,flex:1,backgroundColor:p.subtle,borderRadius:13,paddingHorizontal:8,flexDirection:'row',alignItems:'center',gap:6}}>
        <Icon name="megaphone" size={17} color={p.red}/>
        <View style={{flex:1}}><Copy kind="meta" style={{fontWeight:'700'}}>{shoutName? `${displayName(shoutName)} · ${highlighted.amount} Moolah` : 'Team recognition'}</Copy>
          {highlighted && <Copy kind="meta" color={p.muted} style={{fontSize:10}}>{highlighted.title}</Copy>}</View>
        <Icon name="chevron" size={14} color={p.muted}/>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Give a shout-out" onPress={()=>open('compose',{kind:'Shout-out'})}
        style={{width:45,minHeight:46,alignItems:'center',justifyContent:'center',borderRadius:13,backgroundColor:p.rose}}>
        <Icon name="plus" color={p.red}/>
      </Pressable>
    </Card>
    <Section title="For this shift">
      <Card>
        <Row label="Baton checklists" detail={demo.cloudEnabled?'Your checklist syncs across launches':'Sample opening, handoff, and closing tasks'}
          icon="baton" onPress={()=>router.push('/baton')}/>
        <Divider/>
        <Row label="Running late or calling off?" detail="Send to the sample leader inbox" icon="alert" onPress={()=>router.push({pathname:'/request',params:{kind:'call-off'}})}/>
        <Divider/>
        <Row label="Team Slack" detail="Opens the Waterfront Slack workspace" icon="chat" onPress={()=>router.push({pathname:'/resources',params:{section:'slack'}})}/>
      </Card>
    </Section>
    {notice && <Section title="Around the team"><Card><Row label={notice.title} detail={notice.body} icon="megaphone" onPress={()=>router.navigate('/team')}/></Card></Section>}
  </Screen>;
}
