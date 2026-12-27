import { useRouter } from 'expo-router';
import { Card, Divider, Row, Section } from '../../src/ui';
import { Sheet } from '../../src/sheet';
import { StatusNote } from '../../src/v2/components';
import { useFeature } from '../../src/v2/navigation';
import { useV2 } from '../../src/v2/state';

export default function Leadership() {
  const {data}=useV2(),open=useFeature(),router=useRouter();
  if(data.mode!=='manager')return <Sheet title="Leadership"><StatusNote text="Use the manager demo PIN to try the leadership workspace." icon="lock"/></Sheet>;
  const pending=data.requests.filter((item)=>item.status==='Pending').length;
  return <Sheet title="Leader tools" subtitle="Waterfront manager demo">
    <Section title="Shift operations"><Card>
      <Row label="Edit positions" detail="Assign teammates to stations" icon="schedule" onPress={()=>open('schedule-editor')}/><Divider/>
      <Row label="Leader inbox" detail={`${pending} pending · call-offs and work requests`} icon="chat" onPress={()=>open('inbox')}/><Divider/>
      <Row label="Baton and bounties" detail="Post a task or review a submission" icon="baton" onPress={()=>router.push({pathname:'/baton',params:{view:'Bounties'}})}/><Divider/>
      <Row label="Team calendar" detail="Add and browse sample events" icon="schedule" onPress={()=>open('calendar')}/>
    </Card></Section>
    <Section title="Team records"><Card>
      <Row label="Training" detail="Plans, progress, and ratings" icon="book" onPress={()=>router.push('/training')}/><Divider/>
      <Row label="Infraction review" detail="Issue and waive sample points" icon="lock" onPress={()=>open('infraction-editor')}/><Divider/>
    </Card></Section>
    <StatusNote text="This workspace uses sample staff data. Live role approval, manager alerts, and medical review await operator setup."/>
  </Sheet>;
}
