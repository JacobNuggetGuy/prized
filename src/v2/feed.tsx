import { Linking, View } from 'react-native';
import { Badge, Card, Copy, IconButton, TextButton, usePalette } from '../ui';
import { Icon } from '../icons';
import { Avatar, PhotoPair, StatusNote } from './components';
import { displayName, type FeedItem } from './data';
import { useFeature } from './navigation';
import { roster, useV2 } from './state';

export function FeedCard({post}: {post:FeedItem}) {
  const {data,update}=useV2(), p=usePalette(),open=useFeature();
  const people=roster(data);
  const person=people.find((item)=>item.id===post.author);
  const recipient=people.find((item)=>item.id===post.recipient);
  const bounty=data.bounties.find((item)=>item.id===post.bounty);
  const claimant=people.find((item)=>item.id===bounty?.claimant);
  const liked=data.likes.includes(post.id);
  return <Card style={{padding:15,gap:10}}>
    <View style={{flexDirection:'row',alignItems:'center',gap:9}}>
      {person&&<Avatar person={person} size={37} onPress={()=>open('person',{id:person.id})}/>}
      <View style={{flex:1,gap:2}}><Copy kind="label">{person?displayName(person):'Waterfront'}</Copy><Copy kind="meta" color={p.muted}>{post.time}</Copy></View>
      <Badge accent={post.type==='Shout-out'}>{post.type}</Badge>
    </View>
    {post.type==='Shout-out' && person && recipient && (
      <View style={{gap:9,padding:11,borderRadius:14,backgroundColor:p.rose}}>
        <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
          <Avatar person={person} size={29}/><Icon name="arrow" size={16} color={p.red}/><Avatar person={recipient} size={29}/>
          <Copy kind="label" color={p.red} style={{flex:1}}>{post.amount?`${person.first} gave ${recipient.first} ${post.amount} Moolah`:`${person.first} recognized ${recipient.first}`}</Copy>
        </View>
      </View>
    )}
    <Copy kind="heading" heading>{post.title}</Copy>
    <Copy color={p.muted}>{post.body}</Copy>
    {bounty&&<>
      <Badge accent>{bounty.status} · {bounty.points} Moolah</Badge>
      {claimant&&<Copy kind="meta" color={p.muted}>{bounty.status==='Completed'?'Completed by':'Claimed by'} {displayName(claimant)}</Copy>}
      <PhotoPair before={bounty.before} after={bounty.after}/>
      <TextButton label="View bounty" onPress={()=>open('bounty-editor',{id:bounty.id})}/>
    </>}
    {post.url&&<TextButton label="Open song link" onPress={()=>{void Linking.openURL(post.url!).catch(()=>{});}}/>}
    <View style={{flexDirection:'row',alignItems:'center',gap:7}}>
      <IconButton icon="heart" label={liked?`Unlike ${post.title}`:`Like ${post.title}`} onPress={()=>update((current)=>({
        ...current,likes:current.likes.includes(post.id)?current.likes.filter((id)=>id!==post.id):[...current.likes,post.id],
      }))}/>
      {liked&&<Copy kind="meta" color={p.red}>Liked</Copy>}
      {person && person.id!==data.person.id && <TextButton label="Give a shout-out" onPress={()=>open('compose',{kind:'Shout-out',recipient:person.id,from:post.title})}/>}
    </View>
  </Card>;
}

export function EmptyFeed() {
  return <StatusNote text="There are no items in this view yet." icon="chat"/>;
}
