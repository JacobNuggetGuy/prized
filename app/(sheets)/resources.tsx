import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';
import { Sheet } from '../../src/sheet';
import { Badge, Button, Card, Copy, Divider, Row, Section } from '../../src/ui';
import { Message, StatusNote } from '../../src/v2/components';
import { externalForms } from '../../src/requests/external-forms';
import { formNames, resourceLinks } from '../../src/v2/data';
import { useFeature } from '../../src/v2/navigation';
import { makeId, useV2 } from '../../src/v2/state';

export default function Resources() {
  const router=useRouter(),open=useFeature(),{update}=useV2();
  const {section}=useLocalSearchParams<{section?:string}>();
  const [medical,setMedical]=useState(false),[attached,setAttached]=useState(false),[submitted,setSubmitted]=useState(false),[error,setError]=useState('');
  async function openLink(url:string) {
    try{await Linking.openURL(url);}catch{setError('Couldn’t open the link on this device.');}
  }
  function submitSample(){
    if(!attached||submitted)return;
    const id=makeId();
    update((current)=>({...current,requests:[{id,person:current.person.id,kind:'Sample medical removal request',
      detail:'Placeholder attachment only. The operator still needs to assign private reviewers.',status:'Pending'},...current.requests]}));
    setSubmitted(true);
  }
  if (section==='slack') return <Sheet title="Team Slack">
    <StatusNote text="Opens the Waterfront workspace. Join or sign in using your existing Slack access. A direct in-app Slack integration is not connected." icon="chat"/>
    <Button label="Open Waterfront Slack" icon="arrow" onPress={()=>openLink('https://thecoop412.slack.com/')}/>
    {error&&<Message text={error}/>}
  </Sheet>;
  return <Sheet title="Forms and policies">
    <Section title="Work requests"><Card>
      {formNames.map((title,i)=><View key={title}>{i>0&&<Divider/>}<Row label={title} icon="document"
        detail={externalForms[title]?'Opens Google Forms':undefined}
        onPress={()=>externalForms[title]?void openLink(externalForms[title]):router.push({pathname:'/request',params:{title}})}/></View>)}
      <Divider/><Row label="Submit doctor’s note" detail="Medical infraction removal · sample attachment only" icon="lock" onPress={()=>setMedical(!medical)}/>
    </Card>
    {medical&&<Card style={{padding:13,gap:8}}>
      <StatusNote text="Private medical uploads and designated reviewers are pending. This walkthrough accepts a placeholder only." icon="lock"/>
      {submitted?<Badge accent>Sample request saved</Badge>:<>
        <Button label={attached?'Sample attachment added':'Attach sample note'} disabled={attached} secondary onPress={()=>setAttached(true)}/>
        <Button label="Submit sample removal request" disabled={!attached} onPress={submitSample}/>
      </>}
    </Card>}
    </Section>
    <Section title="Policies and documents"><Card>{resourceLinks.map((value,i)=><View key={value.title}>{i>0&&<Divider/>}
      <Row label={value.title} detail="Opens the Waterfront reference" icon="document" onPress={()=>openLink(value.url)}/>
    </View>)}</Card></Section>
    <Section title="About Waterfront"><Card>
      <Row label="Message from our operator" icon="chat" onPress={()=>open('about')}/><Divider/>
      <Row label="Mission and vision" icon="heart" onPress={()=>open('mission')}/><Divider/>
      <Row label="Team calendar" icon="schedule" onPress={()=>open('calendar')}/>
    </Card></Section>
    <Copy kind="meta">Wage change, uniform and shoes, PTO, and BarkBox open the Waterfront Google Forms.</Copy>
    {error&&<Message text={error}/>}
  </Sheet>;
}
