import { Link, useRouter } from 'expo-router';
import { Platform, Pressable, View } from 'react-native';
import { Badge, Card, Copy, Divider, IconButton, Row, Screen, Section, radius, usePalette } from '../../src/ui';
import { Icon } from '../../src/icons';
import { Avatar, Choices, Lead } from '../../src/v2/components';
import { areaNames, badgeTiers, displayName, storeToday } from '../../src/v2/data';
import { useFeature } from '../../src/v2/navigation';
import { streaks, useV2, wallet } from '../../src/v2/state';

export default function Profile() {
  const {data}=useV2(),p=usePalette(),open=useFeature(),router=useRouter();
  const profile=data.profile, id=data.person.id, person={...data.person,photo:profile.photo??data.person.photo};
  const counts=streaks(data.checkIns);
  const next=badgeTiers.find((badge)=>badge.days>counts.best);
  const received=data.feed.filter((post)=>post.type==='Shout-out' && post.recipient===id);
  const font=profile.font==='Editorial' ? (Platform.OS==='ios'?'Georgia':'serif') : undefined;
  const stats=[
    ['Current streak',String(counts.current)],['Best streak',String(counts.best)],
    ['Shout-outs received',String(received.length)],['Shout-outs given',String(data.feed.filter((post)=>post.type==='Shout-out'&&post.author===id).length)],
    ['Bounties created',data.mode==='manager'?String(data.bounties.filter((item)=>!['lobby','drinks','shelves'].includes(item.id)).length):'0'],
    ['Bounties completed',String(data.bounties.filter((item)=>item.status==='Completed'&&item.claimant===id).length)],
  ];
  return <Screen>
    <Lead title="Profile" action={Platform.OS==='ios' ?
      <Link href={{ pathname: '/feature', params: { view: 'settings' } }}>
        <Link.Trigger><Pressable accessibilityRole="button" accessibilityLabel="Profile settings"
          style={({ pressed }) => ({ minWidth: 44, minHeight: 44, borderRadius: radius.control, alignItems: 'center',
            justifyContent: 'center', backgroundColor: p.subtle, opacity: pressed ? 0.7 : 1 })}>
          <Icon name="settings" color={p.text}/>
        </Pressable></Link.Trigger>
        <Link.Menu>
          <Link.MenuAction icon="pencil" onPress={() => open('edit')}>Edit profile</Link.MenuAction>
          <Link.MenuAction icon="doc.text" onPress={() => router.push('/resources')}>Forms and policies</Link.MenuAction>
        </Link.Menu>
      </Link> : <IconButton label="Profile settings" icon="settings" onPress={()=>open('settings')}/>}/>
    <Card style={{padding:17,gap:12}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:13}}>
        <Avatar person={person} size={67} onPress={()=>open('edit',{photo:'yes'})}/>
        <View style={{flex:1,gap:4}}>
          <Copy heading kind="heading" style={{fontFamily:font,fontSize:28,lineHeight:34}}>{displayName(person)}</Copy>
          <Copy color={p.muted}>{areaNames[data.person.area]}{data.mode==='manager'?' · Manager demo':data.mode==='shift-lead'?' · Shift lead demo':''}</Copy>
          <Badge accent>{wallet(data)} Moolah</Badge>
        </View>
      </View>
      {data.enabled.includes('tag') && <Badge>Waterfront badge</Badge>}
      {data.leaderRequested && <Badge>Leader access requested · sample</Badge>}
      <Row label="Edit profile" icon="edit" onPress={()=>open('edit')}/>
    </Card>
    <Section title="Passions">
      <Card style={{padding:14}}>{profile.passions.length?<Choices>{profile.passions.map((passion)=><Badge key={passion} accent>{passion}</Badge>)}</Choices>:<Copy color={p.muted}>Add passions in Edit Profile.</Copy>}</Card>
    </Section>
    <Card><Row label="Favorite work position" detail={profile.position || 'No favorite yet'} icon="baton"/></Card>
    <View style={{flexDirection:'row',gap:9}}>
      <Card style={{flex:1,minHeight:106,padding:13,gap:9}}><Copy kind="meta" color={p.muted}>FAVORITE MENU ITEM</Copy><Copy kind="label">{profile.menu || 'Pick a favorite'}</Copy></Card>
      <Card style={{flex:1,minHeight:106,padding:13,gap:9}}><Copy kind="meta" color={p.muted}>FAVORITE SAUCE</Copy><Copy kind="label">{profile.sauce || 'Pick a favorite'}</Copy></Card>
    </View>
    <Card><Row label="My playlist" detail={profile.tracks.length?profile.tracks.map((track)=>track.title).join(' · '):'Add a song you love'} icon="star" onPress={()=>open('playlist')}/></Card>
    <Section title="Recognition">
      <View style={{flexDirection:'row',flexWrap:'wrap',gap:8}}>
        {stats.map(([label,value])=><Card key={label} style={{width:'48%',padding:12,gap:3}}>
          <Copy kind="heading">{value}</Copy><Copy kind="meta" color={p.muted}>{label}</Copy>
        </Card>)}
      </View>
      <Copy kind="meta" color={p.muted}>A streak counts days in a row with a PIN sign-in. Sundays are skipped and never break a streak.</Copy>
      <Card style={{padding:14,gap:10}}>
        <Choices>{badgeTiers.map((tier)=><Badge key={tier.label} accent={counts.best>=tier.days}>{tier.label}</Badge>)}</Choices>
        <Copy kind="meta" color={p.muted}>{next?`${next.days-counts.best} days to ${next.label} · as of ${storeToday()}`:'Diamond earned'}</Copy>
      </Card>
      <Card><Row label="Shout-outs received" detail={received[0]?.body ?? 'Your recognition lands here'} icon="heart" onPress={()=>open('shoutouts',{filter:'received'})}/></Card>
      <Card><Row label="Shout-outs given" detail="View your shout-out history" icon="megaphone" onPress={()=>open('shoutouts',{filter:'given'})}/></Card>
    </Section>
    <Section title="Work and rewards">
      <Card>
        <Row label="Moolah shop" icon="bag" onPress={()=>router.push('/rewards')}/><Divider/>
        <Row label="My receipts" icon="document" onPress={()=>open('receipts')}/><Divider/>
        <Row label="My infractions" detail="Private sample history" icon="lock" onPress={()=>open('records')}/><Divider/>
        <Row label="Forms and policies" icon="document" onPress={()=>router.push('/resources')}/>
        {data.mode==='manager'&&<><Divider/><Row label="Leadership workspace" icon="team" onPress={()=>router.push('/leadership')}/></>}
      </Card>
    </Section>
  </Screen>;
}
