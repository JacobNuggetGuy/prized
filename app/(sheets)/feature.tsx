import { Redirect, useLocalSearchParams } from 'expo-router';
import { Sheet } from '../../src/sheet';
import { StatusNote } from '../../src/v2/components';
import { Compose, Shoutouts, Teammate } from '../../src/v2/team-views';
import { Calendar } from '../../src/v2/schedule-views';
import { EditProfile, Playlist, Receipts, Records, Settings } from '../../src/v2/profile-views';
import { BountyEditor, Inbox, InfractionEditor } from '../../src/v2/leader-views';
import { Mission, OperatorMessage } from '../../src/v2/resources';

const features={
  calendar:Calendar,edit:EditProfile,person:Teammate,shoutouts:Shoutouts,compose:Compose,playlist:Playlist,
  receipts:Receipts,records:Records,settings:Settings,about:OperatorMessage,mission:Mission,inbox:Inbox,
  'bounty-editor':BountyEditor,'infraction-editor':InfractionEditor,
};
export default function FeatureScreen() {
  const {view,date}=useLocalSearchParams<{view?:string;date?:string}>();
  if (view==='roster' || view==='schedule-editor') return <Redirect href={{ pathname: view==='roster'?'/team-roster':'/setup', params: { date } }}/>;
  const Content=typeof view==='string'&&Object.hasOwn(features,view)?features[view as keyof typeof features]:null;
  return Content?<Content key={view}/>:<Sheet title="Prized"><StatusNote text="Choose a feature from Today, Schedule, Team, or Profile."/></Sheet>;
}
