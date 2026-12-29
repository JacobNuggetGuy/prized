import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Sheet } from '../../src/sheet';
import { Badge, Button, Copy, usePalette } from '../../src/ui';
import { Field, Message, StatusNote } from '../../src/v2/components';
import { formNames } from '../../src/v2/data';
import { makeId, useV2 } from '../../src/v2/state';

const labels: Record<string,string> = {
  'time-off':'Request time off', availability:'Change availability', meeting:'Meet with a leader',
  swap:'Request a shift swap', 'call-off':'Running late or calling off',
};

export default function Request() {
  const {kind,title}=useLocalSearchParams<{kind?:string;title?:string}>();
  const name=typeof kind==='string'&&Object.hasOwn(labels,kind)?labels[kind]:
    typeof title==='string'&&formNames.some((item)=>item===title)?title:undefined;
  const {update}=useV2(),p=usePalette();
  const [note,setNote]=useState(''),[sent,setSent]=useState(false),[error,setError]=useState('');
  function send() {
    if(!name || sent) return;
    if(!note.trim()) {setError('Add a brief note before saving.');return;}
    const id=makeId();
    if(update((current)=>({...current,requests:[{id,person:current.person.id,kind:name,detail:note.trim(),status:'Pending'},...current.requests]}))) setSent(true);
  }
  return <Sheet title={name ?? 'Work request'} cancel={!!name && !sent}>
    <StatusNote text="Demo queue · saved on this device. Manager notifications and official forms await Waterfront setup."/>
    {sent ? <>
      <Badge accent>Pending</Badge><Copy kind="heading" heading>Added to the leader inbox</Copy>
      <Copy color={p.muted}>Switch to the manager demo to review and respond to this request.</Copy>
    </> : name ? <>
      <Field label={kind==='call-off'?'Message to leadership':'Request details'} multiline value={note} maxLength={320} onChangeText={setNote} placeholder="Type a short sample message"/>
      {error&&<Message text={error}/>}
      <Button label={kind==='call-off'?'Send to demo inbox':'Submit demo request'} icon="arrow" onPress={send}/>
    </> : <StatusNote text="Choose a request from Today, Schedule, or Forms and Policies."/>}
  </Sheet>;
}
