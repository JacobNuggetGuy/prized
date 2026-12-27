import { useRouter } from 'expo-router';
import { Badge, Card, Divider, Row, Section } from '../../src/ui';
import { Sheet } from '../../src/sheet';
import { StatusNote } from '../../src/v2/components';
import { useFeature } from '../../src/v2/navigation';
import { useV2 } from '../../src/v2/state';

export default function Leadership() {
  const {data}=useV2(),open=useFeature(),router=useRouter();
  if(data.mode!=='manager')return <Sheet title="Leadership"><StatusNote text="Use the manager demo PIN to try the leadership workspace." icon="lock"/></Sheet>;
  const pending=data.requests.filter((item)=>item.status==='Pending').length;
  return <Sheet title="Leadership" subtitle="Waterfront manager walkthrough">
    <Badge accent>Manager demo</Badge>
    <Section title="Shift operations"><Card>
      <Row label="Leader inbox" detail={`${pending} pending · call-offs and work requests`} icon="chat" onPress={()=>open('inbox')}/><Divider/>
      <Row label="Schedule editor" detail="Change sample staff positions by time block" icon="schedule" onPress={()=>open('schedule-editor')}/><Divider/>
      <Row label="Training" detail="In training, completed, ratings and plan" icon="book" onPress={()=>router.push('/training')}/><Divider/>
      <Row label="Baton and bounties" detail="Post a task or review a submission" icon="baton" onPress={()=>router.push({pathname:'/baton',params:{view:'Bounties'}})}/><Divider/>
      <Row label="Infraction review" detail="Issue and waive sample points" icon="lock" onPress={()=>open('infraction-editor')}/><Divider/>
      <Row label="Team calendar" detail="Add and browse sample events" icon="schedule" onPress={()=>open('calendar')}/>
    </Card></Section>
    <StatusNote text="This workspace uses sample staff data. Live role approval, manager alerts, and medical review await operator setup."/>
  </Sheet>;
}
