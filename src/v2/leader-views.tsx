import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Sheet } from '../sheet';
import { Badge, Button, Card, Copy, Section, TextButton, usePalette } from '../ui';
import { Choice, Choices, Field, Message, PhotoPair, StatusNote } from './components';
import { displayName, pointsRules, storeToday, type WorkRequest } from './data';
import { selectPhoto } from './photo';
import { makeId, roster, useV2 } from './state';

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
  const {id}=useLocalSearchParams<{id?:string}>();
  const {data,update}=useV2(),p=usePalette();
  const manager=data.mode==='manager';
  const bounty=data.bounties.find((item)=>item.id===id);
  const [title,setTitle]=useState(''),[body,setBody]=useState(''),[points,setPoints]=useState('10');
  const [before,setBefore]=useState<string>(),[after,setAfter]=useState<string>();
  const [message,setMessage]=useState(''),[published,setPublished]=useState(false);
  async function photo(side:'before'|'after'){
    try{const uri=await selectPhoto();if(uri)(side==='before'?setBefore:setAfter)(uri);}
    catch{setMessage('Couldn’t open the photo. Try another image or use a sample.');}
  }
  function publish(){
    const award=Number(points);
    if(!title.trim()||!body.trim()||!Number.isInteger(award)||award<1||award>100){
      setMessage('Add a title, instructions, and 1–100 sample Moolah.');return;
    }
    const bountyId=makeId(),postId=makeId();
    if(update((current)=> current.mode!=='manager'?current:({...current,bounties:[
      {id:bountyId,title:title.trim(),body:body.trim(),points:award,before:before??'sample:before',status:'Open'},...current.bounties],
      feed:[{id:postId,type:'Bounty',author:current.person.id,title:title.trim(),body:body.trim(),bounty:bountyId,time:'Just now'},...current.feed]})))setPublished(true);
  }
  function claimOrSubmit(action:'claim'|'submit'|'approve'){
    if(!bounty)return;
    const success=update((current)=>{
      const existing=current.bounties.find((item)=>item.id===bounty.id);
      if(!existing)return current;
      if(action==='claim'&&existing.status==='Open')return {...current,bounties:current.bounties.map((item)=>item.id===bounty.id?{...item,status:'Claimed',claimant:current.person.id}:item)};
      if(action==='submit'&&existing.status==='Claimed'&&existing.claimant===current.person.id)
        return {...current,bounties:current.bounties.map((item)=>item.id===bounty.id?{...item,status:'Submitted',after:after??'sample:after'}:item)};
      if(action==='approve'&&current.mode==='manager'&&existing.status==='Submitted'&&existing.claimant){
        const person=existing.claimant;
        return {...current,balances:{...current.balances,[person]:(current.balances[person]??0)+existing.points},
          bounties:current.bounties.map((item)=>item.id===bounty.id?{...item,status:'Completed'}:item)};
      }
      return current;
    });
    if(success)setMessage(action==='claim'?'Bounty claimed.':action==='submit'?'Submitted to the sample leader queue.':'Bounty completed and Moolah awarded.');
  }
  if(!bounty && id) return <Sheet title="Bounty"><StatusNote text="This bounty is no longer in the walkthrough."/></Sheet>;
  if(!bounty && !manager) return <Sheet title="Post a bounty"><StatusNote text="Only manager mode can post a sample bounty." icon="lock"/></Sheet>;
  return <Sheet title={bounty?.title??'Post a bounty'}>
    {bounty?<>
      <Badge accent>{bounty.status} · {bounty.points} Moolah</Badge>
      <Copy color={p.muted}>{bounty.body}</Copy>
      <PhotoPair before={bounty.before} after={bounty.after??after}/>
      {bounty.status==='Open'&&<Button label="Claim bounty" onPress={()=>claimOrSubmit('claim')}/>}
      {bounty.status==='Claimed'&&bounty.claimant===data.person.id&&<>
        <Button label="Choose after photo" secondary onPress={()=>photo('after')}/>
        <TextButton label="Use sample after photo" onPress={()=>setAfter('sample:after')}/>
        <Button label="Submit for review" onPress={()=>claimOrSubmit('submit')}/>
      </>}
      {manager&&bounty.status==='Submitted'&&<Button label="Approve and award Moolah" onPress={()=>claimOrSubmit('approve')}/>}
      {bounty.status==='Submitted'&&!manager&&<StatusNote text="Waiting for a sample leader to review."/>}
    </>:published?<Copy kind="heading" heading>Bounty posted to Baton and Team.</Copy>:<>
      <Field label="Bounty title" value={title} maxLength={80} onChangeText={setTitle}/>
      <Field label="What needs doing?" value={body} maxLength={300} multiline onChangeText={setBody}/>
      <Field label="Moolah reward" value={points} maxLength={3} keyboardType="number-pad" onChangeText={(value)=>setPoints(value.replace(/[^0-9]/g,''))}/>
      <PhotoPair before={before}/>
      <Button label="Choose before photo" secondary onPress={()=>photo('before')}/>
      <TextButton label="Use sample before photo" onPress={()=>setBefore('sample:before')}/>
      <Button label="Publish bounty" onPress={publish}/>
    </>}
    {message&&<Message text={message}/>}
    <StatusNote text="Demo photos and rewards are local to this device. Live photo storage and approvals await owner setup."/>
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
