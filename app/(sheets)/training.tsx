import { useState } from 'react';
import { Badge, Button, Card, Copy, Row, Section, usePalette } from '../../src/ui';
import { Segments } from '../../src/segments';
import { Sheet } from '../../src/sheet';
import { Choice, Choices, Field, StatusNote } from '../../src/v2/components';
import { displayName } from '../../src/v2/data';
import { makeId, roster, useV2 } from '../../src/v2/state';

const views=['In training','Completed','Ratings','Training Plan'] as const;
export default function Training() {
  const {data,update}=useV2(),p=usePalette();
  const [view,setView]=useState<typeof views[number]>('In training');
  const people=roster(data),[person,setPerson]=useState(people[0].id),[title,setTitle]=useState('');
  if(data.mode!=='manager')return <Sheet title="Training"><StatusNote text="Training records are available in manager mode." icon="lock"/></Sheet>;
  const visible=data.training.filter((item)=>view==='Ratings'||view==='Training Plan'||item.status===view);
  function assign() {
    if(!title.trim())return;
    const id=makeId();
    update((current)=>current.mode!=='manager'?current:({...current,training:[...current.training,{id,person,title:title.trim(),status:'In training'}]}));
    setTitle('');setView('In training');
  }
  return <Sheet title="Training" subtitle="Leader-only sample training records">
    <Segments options={views} value={view} onChange={setView}/>
    {view==='Training Plan'&&<Section title="Assign a training item">
      <Choices>{people.map((member)=><Choice key={member.id} label={displayName(member)} selected={member.id===person} onPress={()=>setPerson(member.id)}/>)}</Choices>
      <Field label="Training item" placeholder="Guest handoff refresher" value={title} onChangeText={setTitle} maxLength={100}/>
      <Button label="Assign training" icon="plus" disabled={!title.trim()} onPress={assign}/>
    </Section>}
    {visible.map((item)=><Card key={item.id} style={{padding:12,gap:8}}>
      <Row label={item.title} detail={people.find((value)=>value.id===item.person)?.first??'Teammate'} icon="book" trailing={<Badge>{item.status}</Badge>}/>
      {view==='Ratings' ? <>
        <Copy kind="meta" color={p.muted}>{item.rating?`Rating: ${item.rating} of 5`:'No rating yet'}</Copy>
        <Choices>{[1,2,3,4,5].map((rating)=><Choice key={rating} label={`Rate ${rating}`} selected={item.rating===rating}
          onPress={()=>update((current)=>current.mode!=='manager'?current:({...current,training:current.training.map((entry)=>entry.id===item.id?{...entry,rating}:entry)}))}/>)}</Choices>
      </>:item.status==='In training'&&<Button secondary label="Mark training complete" onPress={()=>update((current)=>current.mode!=='manager'?current:({...current,
        training:current.training.map((entry)=>entry.id===item.id?{...entry,status:'Completed'}:entry)}))}/>}
    </Card>)}
    {!visible.length&&<StatusNote text="No records in this tab." icon="book"/>}
  </Sheet>;
}
