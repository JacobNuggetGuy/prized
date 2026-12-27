import { Card, Copy, Row, Section, usePalette } from '../ui';
import { Sheet } from '../sheet';
import { Avatar, StatusNote } from './components';

export function OperatorMessage() {
  const p=usePalette();
  return <Sheet title="A message from our operator">
    <Card style={{padding:18,gap:13}}>
      <Avatar person={{id:'operator',first:'Michael',last:'Osborne',role:'Leader',area:'Leadership',color:'#8e3353'}} size={62}/>
      <Copy kind="heading" heading>Michael Osborne</Copy><Copy kind="meta" color={p.muted}>Waterfront operator</Copy>
      <Copy>We are so excited to have you as part of our team at Chick-fil-A. We are deeply motivated by our mission. We like to sell chicken, but it’s tied to a bigger mission: to be the world’s most caring company.</Copy>
      <Copy>You were selected because we believe you can help us achieve our mission. This site is a guide to give you some of the tools you need to help us in our mission. We believe in you and we are excited to have you join the team.</Copy>
      <Copy kind="label">From Mike</Copy>
    </Card>
    <StatusNote text="The operator’s approved profile photo will appear here when the live account is connected."/>
  </Sheet>;
}

export function Mission() {
  const p=usePalette();
  return <Sheet title="Mission and vision">
    <Section title="Corporate vision"><Card style={{padding:16}}>
      <Copy kind="heading">To be the world’s most <Copy kind="heading" color={p.red}>caring</Copy> company.</Copy>
    </Card></Section>
    <Section title="Chick-fil-A Waterfront store vision"><Card style={{padding:16}}>
      <Copy kind="heading">To be a restaurant where people are seen, where pace is fast but the moments are slow.</Copy>
    </Card></Section>
    <Section title="Uphold and embody your B.E.S.T."><Card>
      {['Bright','Excellence','Stewardship','Trustworthy'].map((word)=><Row key={word} label={word} icon="star"/>)}
    </Card></Section>
  </Sheet>;
}
