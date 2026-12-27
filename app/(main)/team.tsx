import { useState } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Card, Divider, IconButton, Row, Screen, Section, Segments, TextButton } from '../../src/ui';
import { Choices, Choice, Lead } from '../../src/v2/components';
import { displayName } from '../../src/v2/data';
import { FeedCard, EmptyFeed } from '../../src/v2/feed';
import { useFeature } from '../../src/v2/navigation';
import { roster, useV2 } from '../../src/v2/state';

const tabs=['Feed','Directory'] as const;
const filters=['All','Shout-outs','Bounties','Songs','Posts'] as const;

export default function Team() {
  const {data}=useV2(),open=useFeature(),router=useRouter();
  const [tab,setTab]=useState<typeof tabs[number]>('Feed');
  const [filter,setFilter]=useState<typeof filters[number]>('All');
  const entries=data.feed.filter((post)=>filter==='All'|| (filter==='Posts' ? ['Post','Announcement'].includes(post.type):
    filter==='Shout-outs'?post.type==='Shout-out':filter==='Bounties'?post.type==='Bounty':post.type==='Song'));
  return <Screen>
    <Lead eyebrow="WATERFRONT" title="Team" action={<IconButton label="New team post" icon="plus" onPress={()=>open('compose',{kind:'Post'})}/>}/>
    <Segments options={tabs} value={tab} onChange={setTab}/>
    {tab==='Feed'?<>
      <Choices>{filters.map((item)=><Choice key={item} label={item} selected={filter===item} onPress={()=>setFilter(item)}/>)}</Choices>
      <Section title="Latest" action={<TextButton label="Shout-outs" onPress={()=>open('shoutouts')}/>}>
        {entries.length?entries.map((post)=><FeedCard key={post.id} post={post}/>):<EmptyFeed/>}
      </Section>
    </>:<Section title="Team directory"><Card>{roster(data).map((person,i)=><View key={person.id}>
      {i>0&&<Divider/>}<Row label={displayName(person)} detail={person.role} icon="team" onPress={()=>open('person',{id:person.id})}/>
    </View>)}</Card></Section>}
    <Section title="Around Waterfront"><Card>
      <Row label="Team calendar" icon="schedule" onPress={()=>open('calendar')}/><Divider/>
      <Row label="Team Slack" icon="chat" onPress={()=>router.push({pathname:'/resources',params:{section:'slack'}})}/>
    </Card></Section>
  </Screen>;
}
