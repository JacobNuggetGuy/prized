import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Linking } from 'react-native';
import { Sheet } from '../../src/sheet';
import { Button } from '../../src/ui';
import { Field, Message, StatusNote } from '../../src/v2/components';
import { formNames } from '../../src/v2/data';
import { makeId, useV2 } from '../../src/v2/state';
import { externalForms } from '../../src/requests/external-forms';
import { AvailabilityRequest, MeetingRequest, RequestGuide, RequestResult } from '../../src/requests/views';

const labels: Record<string,string> = {
  'time-off':'Request time off', availability:'Change availability', meeting:'Meet with a leader',
  swap:'Request a shift swap', 'call-off':'Running late or calling off',
};

export default function Request() {
  const {kind,title}=useLocalSearchParams<{kind?:string;title?:string}>();
  const name=typeof kind==='string'&&Object.hasOwn(labels,kind)?labels[kind]:
    typeof title==='string'&&formNames.some((item)=>item===title)?title:undefined;
  const {update}=useV2();
  const id=useRef(makeId()).current;
  const [note,setNote]=useState(''),[sent,setSent]=useState(false),[error,setError]=useState('');
  function send() {
    if(!name || sent) return;
    if(!note.trim()) {setError('Add a brief note before saving.');return;}
    if(update((current)=>!current.mode || current.requests.some((request)=>request.id===id)?current:({...current,requests:[{id,person:current.person.id,kind:name,detail:note.trim(),status:'Pending'},...current.requests]}))) setSent(true);
  }
  if (name==='Change availability') return <AvailabilityRequest/>;
  if (name==='Meet with a leader') return <MeetingRequest/>;
  const external = name && Object.hasOwn(externalForms,name) ? externalForms[name] : undefined;
  if (external) return <Sheet title={name ?? 'Work request'}>
    <StatusNote text="This Waterfront request opens in Google Forms."/>
    <Button label="Open official form" icon="arrow" onPress={() => {
      void Linking.openURL(external).catch(() => setError('Couldn’t open Google Forms. Try again.'));
    }}/>
    {error && <Message text={error}/>}
  </Sheet>;
  return <Sheet title={name ?? 'Work request'} cancel={!!name && !sent}>
    {sent ? <RequestResult/> : name ? <>
      <RequestGuide name={name}/>
      <Field label={kind==='call-off'?'Message to leadership':'Request details'} multiline value={note} maxLength={320}
        onChangeText={setNote} placeholder="Add the details for leadership"/>
      {error&&<Message text={error}/>}
      <Button label={kind==='call-off'?'Send to demo inbox':'Submit demo request'} icon="arrow" onPress={send}/>
      <StatusNote text="This request goes to the demo inbox on this device."/>
    </> : <StatusNote text="Choose a request from Today, Schedule, or Forms and Policies."/>}
  </Sheet>;
}
