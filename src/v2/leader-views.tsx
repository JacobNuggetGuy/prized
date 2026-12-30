import { useRef, useState } from 'react';
import { Platform } from 'react-native';
import { successHaptic } from '../haptics';
import { useLocalSearchParams } from 'expo-router';
import { Sheet } from '../sheet';
import { Badge, Button, Card, Copy, Section, TextButton, usePalette } from '../ui';
import { Choice, Choices, Field, Message, PhotoPair, StatusNote } from './components';
import { displayName, pointsRules, storeToday, type WorkRequest } from './data';
import { selectPhoto } from './photo';
import { makeId, roster, useV2, wallet } from './state';

export function Inbox() {
  const {data,update}=useV2(),p=usePalette();
  const people=roster(data);
  function review(id:string,status:WorkRequest['status']){
    update((current)=>({...current,requests:current.requests.map((item)=>item.id===id?{...item,status}:item)}));
  }
  if(data.mode!=='manager')return <Sheet title="Leader inbox"><StatusNote text="Use the manager demo PIN to open this inbox." icon="lock"/></Sheet>;
  return <Sheet title="Leader inbox" subtitle="Requests and shift messages">
    <StatusNote text="Sample inbox shared by employee and manager modes on this device. No Slack, SMS, or manager alerts are sent."/>
    {data.requests.map((item)=><Card key={item.id} style={{padding:14,gap:9}}>
      <Badge accent={item.status==='Pending'}>{item.status}</Badge>
      <Copy kind="heading" heading>{item.kind}</Copy>
      <Copy kind="label">{people.find((person)=>person.id===item.person)?displayName(people.find((person)=>person.id===item.person)!):'Sample teammate'}</Copy>
      <Copy color={p.muted}>{item.detail}</Copy>
      {item.status==='Pending'&&<Choices>{(item.kind==='Running late or calling off'?['Acknowledged']:['Approved','Declined']).map((option)=>
        <Choice key={option} label={option==='Acknowledged'?'Acknowledge':option==='Approved'?'Approve':'Decline'}
          onPress={()=>review(item.id,option as WorkRequest['status'])}/>)}</Choices>}
    </Card>)}
    {!data.requests.length&&<StatusNote text="No requests yet."/>}
  </Sheet>;
}

export function BountyEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, update, whenSaved } = useV2();
  const p = usePalette();
  const manager = data.mode === 'manager';
  const bounty = data.bounties.find((item) => item.id === id);
  const claimant = roster(data).find((person) => person.id === bounty?.claimant);
  const own = bounty?.createdBy === data.person.id;
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [points, setPoints] = useState('10');
  const [before, setBefore] = useState<string>();
  const [after, setAfter] = useState<string>();
  const [message, setMessage] = useState('');
  const [published, setPublished] = useState(false);
  const [picking, setPicking] = useState(false);
  const photoInFlight = useRef(false);
  const bountyId = useRef(makeId()).current;

  async function photo(side: 'before' | 'after', source: 'camera' | 'library') {
    if (photoInFlight.current) return;
    photoInFlight.current = true;
    setPicking(true);
    setMessage('');
    try {
      const uri = await selectPhoto(source);
      if (uri) (side === 'before' ? setBefore : setAfter)(uri);
    } catch (error) {
      const detail = error instanceof Error ? error.message : '';
      setMessage(detail.startsWith('Camera access is off') ? detail : 'Couldn’t open the photo. Try another image or use a sample.');
    } finally {
      photoInFlight.current = false;
      setPicking(false);
    }
  }

  async function confirm(text: string) {
    const saved = await whenSaved();
    setMessage(saved ? text : 'Updated here, but this device couldn’t save the change.');
    if (saved) successHaptic();
  }

  function publish() {
    const award = Number(points);
    if (!title.trim() || !body.trim() || !before || !Number.isInteger(award) || award < 1 || award > 100) {
      setMessage('Add a title, instructions, a before photo, and a reward of 1–100 Moolah.');
      return;
    }
    if (award > wallet(data)) {
      setMessage('Choose a reward within your available balance.');
      return;
    }
    const postId = makeId();
    const changed = update((current) => {
      if (!current.mode || award > wallet(current) || current.bounties.some((item) => item.id === bountyId)) return current;
      const author = current.person.id;
      return {
        ...current,
        balances: { ...current.balances, [author]: wallet(current) - award },
        bounties: [{ id: bountyId, title: title.trim(), body: body.trim(), points: award, before, status: 'Open', createdBy: author }, ...current.bounties],
        feed: [{ id: postId, type: 'Bounty', author, title: title.trim(), body: body.trim(), bounty: bountyId, time: 'Just now' }, ...current.feed],
      };
    });
    if (changed) {
      setPublished(true);
      void confirm('The reward is set aside for the teammate who completes it.');
    }
  }

  function act(action: 'claim' | 'submit' | 'approve') {
    if (!bounty) return;
    const success = update((current) => {
      const existing = current.bounties.find((item) => item.id === bounty.id);
      if (!current.mode || !existing) return current;
      if (action === 'claim' && existing.status === 'Open' && existing.createdBy !== current.person.id) {
        return { ...current, bounties: current.bounties.map((item) => item.id === bounty.id
          ? { ...item, status: 'Claimed', claimant: current.person.id } : item) };
      }
      const submitted = action === 'submit' && existing.status === 'Claimed' && existing.claimant === current.person.id && !!after;
      const legacyApproval = action === 'approve' && current.mode === 'manager' && existing.status === 'Submitted';
      if ((!submitted && !legacyApproval) || !existing.claimant) return current;
      const person = existing.claimant;
      return {
        ...current,
        balances: { ...current.balances, [person]: (current.balances[person] ?? 0) + existing.points },
        bounties: current.bounties.map((item) => item.id === bounty.id
          ? { ...item, status: 'Completed', after: submitted ? after : item.after } : item),
      };
    });
    if (success) void confirm(action === 'claim' ? 'Bounty claimed.' : `All done. ${bounty.points} Moolah awarded.`);
  }

  function photoActions(side: 'before' | 'after') {
    return <>
      {Platform.OS !== 'web' && <Button label={`Take ${side} photo`} icon="camera" secondary disabled={picking} onPress={() => photo(side, 'camera')}/>}
      <Button label={`Choose ${side} photo`} secondary disabled={picking} onPress={() => photo(side, 'library')}/>
      <TextButton label={`Use sample ${side} photo`} onPress={() => {
        if (!photoInFlight.current) (side === 'before' ? setBefore : setAfter)(`sample:${side}`);
      }}/>
    </>;
  }

  if (!bounty && id) return <Sheet title="Bounty"><StatusNote text="This bounty is no longer in the walkthrough."/></Sheet>;
  return <Sheet title={bounty?.title ?? 'Post a bounty'}>
    {bounty ? <>
      <Badge accent>{bounty.status} · {bounty.points} Moolah</Badge>
      <Copy color={p.muted}>{bounty.body}</Copy>
      {claimant && <Copy kind="label">{bounty.status === 'Completed' ? 'Completed by' : 'Claimed by'} {displayName(claimant)}</Copy>}
      <PhotoPair before={bounty.before} after={bounty.after ?? after}/>
      {bounty.status === 'Open' && !own && <Button label="Claim bounty" onPress={() => act('claim')}/>}
      {bounty.status === 'Open' && own && <StatusNote text="Open for a teammate to claim."/>}
      {bounty.status === 'Claimed' && bounty.claimant === data.person.id && <>
        <Section title="Show the finished work">{photoActions('after')}</Section>
        <Button label="Submit bounty" disabled={!after || picking} onPress={() => act('submit')}/>
      </>}
      {manager && bounty.status === 'Submitted' && <Button label="Approve and award Moolah" onPress={() => act('approve')}/>}
      {bounty.status === 'Submitted' && !manager && <StatusNote text="This older bounty is waiting for a manager to review."/>}
    </> : published ? <Copy kind="heading" heading>Bounty posted to Baton and Team.</Copy> : <>
      <Copy color={p.muted}>Pick one job a teammate can claim, finish, and verify with a photo.</Copy>
      <Field label="Bounty title" value={title} placeholder="Reset the beverage station" maxLength={80} onChangeText={setTitle}/>
      <Field label="What needs doing?" value={body} placeholder="Wipe the counter, wash both drip trays, and restock the cup lids." maxLength={300} multiline onChangeText={setBody}/>
      <Field label="Moolah reward" value={points} maxLength={3} keyboardType="number-pad" onChangeText={(value) => setPoints(value.replace(/[^0-9]/g, ''))}
        note={`${wallet(data)} Moolah available. We set the reward aside when you post.`}/>
      <Section title="Before photo">
        <PhotoPair before={before}/>
        {photoActions('before')}
      </Section>
      <Button label="Publish bounty" disabled={picking} onPress={publish}/>
    </>}
    {message && <Message text={message}/>}
    <StatusNote text="Bounty photos, claims, and Moolah are saved on this demo device."/>
  </Sheet>;
}

export function InfractionEditor() {
  const {data,update}=useV2();
  const people=roster(data);
  const [person,setPerson]=useState(people[0].id);
  const [rule,setRule]=useState<typeof pointsRules[number]>(pointsRules[0]);
  const [selected,setSelected]=useState(''),[reason,setReason]=useState(''),[message,setMessage]=useState('');
  if(data.mode!=='manager')return <Sheet title="Infraction review"><StatusNote text="Only manager mode can view the sample team’s infractions." icon="lock"/></Sheet>;
  return <Sheet title="Infraction review" subtitle="Sample records · manager only">
    <StatusNote text="Demo point values. Confirm the official categories and waiver process with the operator before use."/>
    <Section title="Issue a sample infraction"><Choices>{people.map((item)=><Choice key={item.id} label={displayName(item)} selected={person===item.id} onPress={()=>setPerson(item.id)}/>)}</Choices>
      <Choices>{pointsRules.map((item)=><Choice key={item.id} label={`${item.label} · ${item.points} pts`} selected={rule.id===item.id} onPress={()=>setRule(item)}/>)}</Choices>
      <Button label="Record sample infraction" onPress={()=>{const id=makeId();update((current)=>current.mode!=='manager'?current:({...current,
        infractions:[{id,person,reason:rule.label,points:rule.points,date:storeToday()},...current.infractions]}));setMessage('Sample infraction recorded.');}}/>
    </Section>
    <Section title="Recent records">
      {data.infractions.length?data.infractions.map((item)=><Card key={item.id} style={{padding:13,gap:7}}>
        <Copy kind="heading">{item.reason}</Copy><Copy>{people.find((value)=>value.id===item.person)?.first??'Teammate'} · {item.points} pts</Copy>
        {item.waived?<Badge>Waived · {item.waived}</Badge>:selected===item.id?<>
          <Field label="Sample waiver reason" value={reason} onChangeText={setReason} maxLength={140}/>
          <Button label="Confirm waiver" disabled={!reason.trim()} onPress={()=>{update((current)=>current.mode!=='manager'?current:({...current,
            infractions:current.infractions.map((value)=>value.id===item.id&&!value.waived?{...value,waived:reason.trim()}:value)}));
            setMessage('Sample infraction waived.');setSelected('');setReason('');}}/>
        </>:<TextButton label="Waive sample infraction" onPress={()=>{setSelected(item.id);setReason('');}}/>}
      </Card>):<StatusNote text="No sample infractions have been issued."/>}
    </Section>
    {message&&<Message text={message}/>}
  </Sheet>;
}
