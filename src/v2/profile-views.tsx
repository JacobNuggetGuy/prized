import { Linking, View } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useDemo } from '../demo';
import { BirthdaySettings } from '../shop/birthdays';
import { Sheet } from '../sheet';
import { Badge, Button, Card, Copy, Divider, Row, Section, TextButton, usePalette } from '../ui';
import { Segments } from '../segments';
import { Avatar, Choice, Choices, Field, Message, StatusNote } from './components';
import { displayName, offsetDate, pointsRules, positions, storeToday } from './data';
import menu from './menu.json';
import { selectPhoto } from './photo';
import { makeId, useV2 } from './state';

function FavoritePicker({title,choices,value,onChange}:{title:string;choices:readonly string[];value:string;onChange:(next:string)=>void}) {
  const [expanded,setExpanded]=useState(false),[query,setQuery]=useState(''),[count,setCount]=useState(8);
  const results=choices.filter((item)=>item.toLowerCase().includes(query.trim().toLowerCase()));
  return <Card style={{padding:13,gap:8}}>
    <Row label={title} detail={value||'Choose a favorite'} icon="down" onPress={()=>setExpanded(!expanded)}/>
    {expanded&&<>
      <Field label={`Search ${title.toLowerCase()}`} value={query} maxLength={75} onChangeText={(text)=>{setQuery(text);setCount(8);}}/>
      <Choices>{results.slice(0,count).map((item)=><Choice key={item} label={item} selected={item===value} onPress={()=>{onChange(item);setExpanded(false);}}/>)}</Choices>
      {results.length>count&&<TextButton label="Show more results" onPress={()=>setCount(count+12)}/>}
      {query.trim()&&!choices.some((item)=>item.toLowerCase()===query.trim().toLowerCase())&&
        <Button label={`Add “${query.trim()}”`} secondary onPress={()=>{onChange(query.trim());setExpanded(false);}}/>}
    </>}
  </Card>;
}

export function EditProfile() {
  const {data,update}=useV2(),router=useRouter();
  const [draft,setDraft]=useState(data.profile),[passion,setPassion]=useState(''),[error,setError]=useState('');
  function addPassion(){
    const item=passion.trim();
    if(item && !draft.passions.some((value)=>value.toLowerCase()===item.toLowerCase())&&draft.passions.length<12)
      setDraft({...draft,passions:[...draft.passions,item]});
    setPassion('');
  }
  return <Sheet title="Edit profile" subtitle="What your teammates can see" cancel>
    <Avatar person={{...data.person,photo:draft.photo??data.person.photo}} size={71}/>
    <Button label="Choose profile photo" secondary onPress={async()=>{try{const photo=await selectPhoto();if(photo)setDraft((previous)=>({...previous,photo}));}catch{setError('Couldn’t read that photo. Try a different one.');}}}/>
    {draft.photo&&<TextButton label="Remove profile photo" onPress={()=>setDraft({...draft,photo:undefined})}/>}
    <Section title="Passions">
      <Choices>{draft.passions.map((item)=><Choice key={item} label={`Remove ${item}`} selected onPress={()=>setDraft({...draft,passions:draft.passions.filter((value)=>value!==item)})}/>)}</Choices>
      <Field label="Add a passion" value={passion} maxLength={35} onChangeText={setPassion}/>
      <Button label="Add passion" secondary disabled={!passion.trim()||draft.passions.length>=12} onPress={addPassion}/>
    </Section>
    <FavoritePicker title="Work position" choices={[...positions.FOH,...positions.BOH,...positions.Leadership]} value={draft.position} onChange={(position)=>setDraft({...draft,position})}/>
    <FavoritePicker title="Menu item" choices={menu.items} value={draft.menu} onChange={(value)=>setDraft({...draft,menu:value})}/>
    <FavoritePicker title="Sauce" choices={menu.sauces} value={draft.sauce} onChange={(sauce)=>setDraft({...draft,sauce})}/>
    {error&&<Message text={error}/>}
    <Button label="Save profile" icon="check" onPress={()=>{update((current)=>({...current,profile:draft,person:{...current.person,photo:draft.photo},
      extraPeople:current.extraPeople[current.person.id]?{...current.extraPeople,[current.person.id]:{...current.person,photo:draft.photo}}:current.extraPeople,
      publicProfiles:{...current.publicProfiles,[current.person.id]:{...current.publicProfiles[current.person.id],photo:draft.photo}}}));router.back();}}/>
  </Sheet>;
}

function isSongLink(value:string) {
  try {
    const url=new URL(value.trim());
    return url.protocol==='https:'&&!!url.hostname&&!url.username&&!url.password;
  } catch {return false;}
}

export function Playlist() {
  const {data,update}=useV2(),router=useRouter();
  const [title,setTitle]=useState(''),[artist,setArtist]=useState(''),[url,setURL]=useState(''),[message,setMessage]=useState('');
  const limit=data.enabled.includes('playlist')?2:1;
  function save() {
    if(!title.trim()||!isSongLink(url)) {setMessage('Add a song title and a valid HTTPS link, such as a Spotify track link.');return;}
    const id=makeId();
    const ok=update((state)=> state.profile.tracks.length>=limit?state:({...state,profile:{...state.profile,
      tracks:[...state.profile.tracks,{id,title:title.trim(),artist:artist.trim(),url:url.trim()}]}}));
    if(ok){setTitle('');setArtist('');setURL('');setMessage('Song link added.');}
  }
  return <Sheet title="My playlist" subtitle={`${data.profile.tracks.length} of ${limit} slots used`}>
    <StatusNote text="Songs open in your music service. Prized does not stream them."/>
    {data.profile.tracks.map((track)=><Card key={track.id} style={{padding:12}}>
      <Row label={track.title} detail={track.artist||'Open song link'} icon="star" onPress={()=>{void Linking.openURL(track.url).catch(()=>setMessage('Couldn’t open this song link.'));}}/>
      <TextButton label={`Share ${track.title} to Team`} onPress={()=>{const id=makeId();update((current)=>({...current,feed:[{id,author:current.person.id,type:'Song',title:track.title,body:track.artist||'Added to my playlist.',url:track.url,time:'Just now'},...current.feed]}));setMessage('Song shared to the demo feed.');}}/>
      <TextButton label={`Remove ${track.title}`} onPress={()=>update((current)=>({...current,profile:{...current.profile,tracks:current.profile.tracks.filter((value)=>value.id!==track.id)}}))}/>
    </Card>)}
    {data.profile.tracks.length<limit?<Section title="Add a song">
      <Field label="Song title" value={title} maxLength={80} onChangeText={setTitle}/>
      <Field label="Artist" value={artist} maxLength={70} onChangeText={setArtist}/>
      <Field label="Song link" value={url} maxLength={250} autoCapitalize="none" keyboardType="url" onChangeText={setURL}/>
      <Button label="Add song" icon="plus" disabled={!title.trim()||!url.trim()} onPress={save}/>
    </Section>:!data.enabled.includes('playlist')?<Button label="Unlock another slot in the shop" secondary onPress={()=>router.push('/rewards')}/>:null}
    {message&&<Message text={message}/>}
  </Sheet>;
}

export function Receipts() {
  const {data}=useV2();
  return <Sheet title="My receipts" subtitle="Demo shop purchases">
    {data.orders.length ? data.orders.map((order)=><Card key={order.id}><Row label={order.title} detail={order.date} icon="bag" trailing={<Badge>{order.price} Moolah</Badge>}/></Card>):
      <StatusNote text="Your receipts will appear after you redeem a shop item." icon="bag"/>}
  </Sheet>;
}

export function Records() {
  const {data}=useV2();
  const today=storeToday(), cutoff=offsetDate(today,-89);
  const records=data.infractions.filter((item)=>item.person===data.person.id&&item.date>=cutoff&&item.date<=today);
  const total=records.filter((item)=>!item.waived).reduce((sum,item)=>sum+item.points,0);
  return <Sheet title="My infractions" subtitle="Private sample records">
    <Card style={{padding:16,gap:8}}>
      <Copy kind="heading" heading>Hi, {data.person.first}.</Copy><Copy kind="title">{total}</Copy>
      <Copy>Infraction points in the last 90 days</Copy>
      <Copy kind="meta">6 points · possible suspension or loss of your break meal</Copy>
      <Copy kind="meta">8 points · employment review and possible termination</Copy>
    </Card>
    <Section title="Last 90 days">{records.length?records.map((item)=><Card key={item.id}>
      <Row label={item.reason} detail={item.waived?`Waived · ${item.waived}`:item.date} icon="lock" trailing={<Badge>{item.points} pts</Badge>}/>
    </Card>):<StatusNote text="No sample infractions in the last 90 days." icon="lock"/>}</Section>
    <Section title="What each infraction is worth"><Card>
      {pointsRules.map((rule)=><Row key={rule.id} label={rule.label} trailing={<Badge>{rule.points} pts</Badge>}/>)}
    </Card></Section>
    <StatusNote text="Examples only. The operator will confirm the official point values, waiver rules, and note reviewers."/>
  </Sheet>;
}

export function Settings() {
  const {data,ready,reset,switchRole,storageError,update}=useV2(),demo=useDemo(),router=useRouter();
  const [confirm,setConfirm]=useState(false),[resetting,setResetting]=useState(false);
  async function resetDemo(){
    setResetting(true);
    const ok=await reset();
    if(!ok)setResetting(false);
  }
  return <Sheet title="Settings">
    <Section title="Appearance">
      <Segments options={['System','Light','Dark'] as const} value={demo.appearance==='system'?'System':demo.appearance==='light'?'Light':'Dark'}
        onChange={(value)=>void demo.setAppearance(value==='Light'?'light':value==='Dark'?'dark':'system')}/>
      {(data.enabled.includes('rose') || data.enabled.includes('night')) && <Choices>
        {(['Waterfront', 'Rosé', 'Midnight'] as const).filter((theme) => theme === 'Waterfront' || data.enabled.includes(theme === 'Rosé' ? 'rose' : 'night')).map((theme) =>
          <Choice key={theme} label={theme} selected={data.profile.theme===theme}
            onPress={()=>update((current)=>({...current,profile:{...current.profile,theme}}))}/>)}
      </Choices>}
      <Copy kind="meta">Profile fonts and wallpapers are in the Moolah shop.</Copy>
    </Section>
    <BirthdaySettings/>
    <Section title="Walkthrough">
      <Card><Row label="Switch demo role" detail={data.mode==='manager'?'Manager':data.mode==='shift-lead'?'Shift lead':'Employee'} icon="replay" onPress={switchRole}/></Card>
      {confirm?<>
        <StatusNote text="This clears the connected checklist and this device’s sample profiles, requests and activity." icon="alert"/>
        <Button label={resetting?'Resetting…':'Confirm restart'} disabled={resetting||!ready} onPress={resetDemo}/>
        <Button label="Cancel" secondary disabled={resetting} onPress={()=>setConfirm(false)}/>
      </>:<Button label="Restart Demo" secondary onPress={()=>setConfirm(true)}/>}
      {storageError&&<Message text={storageError}/>}
    </Section>
    <Section title="Connection">
      <StatusNote text={demo.cloudEnabled?'Supabase syncs Baton and the demo session. The new profile, schedule, leader inbox, feed and shop use sample data saved on this device.'
        :'This build saves v2 walkthrough activity on this device. The optional Supabase demo connection is not configured.'}/>
      <TextButton label="Forms and policies" onPress={()=>router.push('/resources')}/>
    </Section>
  </Sheet>;
}
