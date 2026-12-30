import { useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Button, Card, Copy, Section, usePalette } from '../ui';
import { Segments } from '../segments';
import { Sheet } from '../sheet';
import { ProfileHero, useProfileBackground } from '../shop/profile';
import { Choice, Choices, Field, Message, StatusNote } from './components';
import { FeedCard, EmptyFeed } from './feed';
import { displayName } from './data';
import { makeId, roster, useV2, wallet } from './state';

const types=['Post','Shout-out'] as const;
export function Compose() {
  const params=useLocalSearchParams<{kind?:string;recipient?:string;from?:string;message?:string}>();
  const {data,update}=useV2(),p=usePalette();
  const [kind,setKind]=useState<typeof types[number]>(params.kind==='Shout-out'?'Shout-out':'Post');
  const [who,setWho]=useState(params.recipient ?? '');
  const [title,setTitle]=useState('');
  const [body,setBody]=useState(params.message?.slice(0,420) ?? (params.from?`Thanks for ${params.from.toLowerCase()}. `:''));
  const [amount,setAmount]=useState('0'),[done,setDone]=useState(false),[error,setError]=useState('');
  const id=useRef(makeId()).current;
  const candidates=roster(data).filter((person)=>person.id!==data.person.id);
  function publish() {
    const points=kind==='Shout-out'?Number(amount):0;
    if(!body.trim()||(kind==='Post'&&!title.trim())) {setError('Add a title and message, or choose a teammate and write a shout-out.');return;}
    if(kind==='Shout-out'&&!candidates.some((person)=>person.id===who)) {setError('Choose a teammate to recognize.');return;}
    if(!Number.isInteger(points)||points<0||points>wallet(data)){setError('Enter a whole Moolah amount within your balance.');return;}
    const saved=update((current)=>{
      if(current.feed.some((post)=>post.id===id)||points>wallet(current)) return current;
      const author=current.person.id;
      return {...current,feed:[{id,author,type:kind,title:kind==='Post'?title.trim():'A team shout-out',body:body.trim(),time:'Just now',
        ...(kind==='Shout-out'?{recipient:who,amount:points}:{})},...current.feed],
        balances:points?{...current.balances,[author]:wallet(current)-points,[who]:(current.balances[who]??0)+points}:current.balances};
    });
    if(saved)setDone(true);
  }
  return <Sheet title={kind==='Post'?'New team post':'Give a shout-out'} cancel={!done}>
    <StatusNote text="Walkthrough feed · updates and Moolah transfers are saved for this demo on this device." icon="chat"/>
    {done?<><Copy kind="heading" heading>Posted to Team</Copy><Copy color={p.muted}>Open the feed to see your new item.</Copy></>:<>
      <Segments options={types} value={kind} onChange={setKind}/>
      {kind==='Post'?<Field label="Post title" value={title} maxLength={100} onChangeText={setTitle}/>:<>
        <Section title="Who are you recognizing?"><Choices>{candidates.map((person)=><Choice key={person.id} label={displayName(person)} selected={who===person.id} onPress={()=>setWho(person.id)}/>)}</Choices></Section>
        <Field label="Moolah amount" value={amount} keyboardType="number-pad" maxLength={4} onChangeText={(value)=>setAmount(value.replace(/[^0-9]/g,''))}
          note={`${wallet(data)} available. Leave at 0 to send a message only.`}/>
      </>}
      <Field label="Message" value={body} onChangeText={setBody} multiline maxLength={420}/>
      {error&&<Message text={error}/>}
      <Button label={kind==='Post'?'Publish post':'Send shout-out'} onPress={publish} icon="arrow"/>
    </>}
  </Sheet>;
}

export function Shoutouts() {
  const {filter}=useLocalSearchParams<{filter?:string}>();
  const {data}=useV2();
  const list=data.feed.filter((post)=>post.type==='Shout-out' &&
    (filter==='given'?post.author===data.person.id:filter==='received'?post.recipient===data.person.id:true));
  return <Sheet title={filter==='given'?'Shout-outs given':filter==='received'?'Shout-outs received':'Shout-outs'}>
    {list.length?list.map((post)=><FeedCard key={post.id} post={post}/>):<EmptyFeed/>}
  </Sheet>;
}

export function Teammate() {
  const {id}=useLocalSearchParams<{id?:string}>();
  const {data}=useV2(),p=usePalette();
  const teammate=roster(data).find((person)=>person.id===id);
  const profile=teammate ? data.publicProfiles[teammate.id] : undefined;
  const background=useProfileBackground(profile);
  if(!teammate)return <Sheet title="Team member"><EmptyFeed/></Sheet>;
  const isMe=teammate.id===data.person.id;
  const honors=data.feed.filter((post)=>post.type==='Shout-out'&&post.recipient===teammate.id);
  return <Sheet title={displayName(teammate)} background={background}>
    <ProfileHero person={teammate} profile={profile} subtitle={teammate.role}/>
    <Card style={{padding:14}}>
      <Copy color={p.muted}>{isMe?data.profile.passions.join(' · ')||'No passions added yet.':'Waterfront team profile'}</Copy>
    </Card>
    <Section title="Recognition">{honors.length?honors.map((post)=><FeedCard key={post.id} post={post}/>):<EmptyFeed/>}</Section>
  </Sheet>;
}
