import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { demoPin, useDemo } from '../src/demo';
import { Icon } from '../src/icons';
import { Rosie, type Mood } from '../src/rosie';
import { Badge, Brand, Button, Copy, IconButton, Screen, TextButton, usePalette } from '../src/ui';
import { Avatar, Choice, Choices, Field, Message } from '../src/v2/components';
import { leaderPin, type Area, type Person } from '../src/v2/data';
import { selectPhoto } from '../src/v2/photo';
import { makeId, useV2, type Mode } from '../src/v2/state';

const steps = [
  { title:'Hey there, I’m Rosie.', body:'I keep the floors clean. Let me show you where to find everything for your shift.', label:'Meet Prized', mood:'hello' },
  { title:'Start with Today.', body:'Your next shift is right up top. Open Baton from here to see what’s left to do.', tab:'Today', rows:['Your next shift','Continue Baton','Give a shout-out'], label:'Continue', mood:'curious' },
  { title:'See where you’re working.', body:'Schedule breaks your shift into position changes. Tap Who’s Working to see the roster.', tab:'Schedule', rows:['2:00–4:00 · Register','4:00–6:00 · Runner','Who’s working'], label:'Continue', mood:'focused' },
  { title:'Find your people.', body:'Open Team for the feed and directory. Profile is home to your favorites, Moolah, and settings.', tab:'Team', rows:['Team feed','Shout-outs','Directory'], label:'Sign in', mood:'cheer' },
] satisfies {title:string;body:string;label:string;mood:Mood;tab?:string;rows?:string[]}[];

const keys = ['1','2','3','4','5','6','7','8','9','','0','delete'];
const colors = ['#ac3056','#655688','#236d65','#89513d'];

function GuideArt({ step }: {step:number}) {
  const p = usePalette();
  const page = steps[step];
  const { width } = useWindowDimensions();
  const travel = Math.min(width,470)*.42;
  const size = step ? 112 : 260;
  const side = useRef(new Animated.Value(0)).current;
  const down = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(1)).current;
  const [reduce,setReduce] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (live) setReduce(value); });
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged',setReduce);
    return () => { live = false; listener.remove(); };
  },[]);
  useEffect(() => {
    const x = step===0 ? 0 : step===2 ? -travel*.83 : travel*.86;
    const y = step===0 ? 1 : step===3 ? -68 : 68;
    if (reduce) { side.setValue(x); down.setValue(y); scale.setValue(1); return; }
    scale.setValue(.88);
    const animation = Animated.parallel([
      Animated.spring(side,{toValue:x,damping:18,stiffness:160,mass:1,useNativeDriver:Platform.OS!=='web'}),
      Animated.spring(down,{toValue:y,damping:18,stiffness:160,mass:1,useNativeDriver:Platform.OS!=='web'}),
      Animated.spring(scale,{toValue:1,damping:11,stiffness:190,mass:1,useNativeDriver:Platform.OS!=='web'}),
    ]);
    animation.start();
    return () => animation.stop();
  },[step,travel,reduce,side,down,scale]);
  return <View style={[styles.art,{backgroundColor:p.rose}]}>
    {page.rows && <View style={[styles.preview,{backgroundColor:p.card,borderColor:p.border}]}
      accessibilityLabel={`Preview of the ${page.tab} screen`}>
      <View style={{height:5,width:34,borderRadius:7,backgroundColor:p.subtle,alignSelf:'center'}} />
      <Copy kind="heading">{page.tab}</Copy>
      {page.rows.map((line)=><View key={line} style={{backgroundColor:p.subtle,padding:7,borderRadius:8}}>
        <Copy kind="meta">{line}</Copy>
      </View>)}
      <View style={{flexDirection:'row',justifyContent:'space-between',paddingTop:3}}>
        {(['today','schedule','team','profile'] as const).map((icon)=><Icon key={icon} name={icon} size={16} color={p.red} />)}
      </View>
    </View>}
    <Animated.View pointerEvents="none" style={{position:'absolute',width:size,height:size*.82,
      transform:[{translateX:side},{translateY:down},{scale}]}}>
      <Rosie mood={page.mood} compact={step>0} />
    </Animated.View>
  </View>;
}

export default function Onboarding() {
  const demo = useDemo();
  const v2 = useV2();
  const p = usePalette();
  const [step,setStep] = useState(0);
  const [scene,setScene] = useState<'tour'|'pin'|'unknown'|'enroll'|'welcome'>('tour');
  const [pin,setPin] = useState('');
  const [first,setFirst] = useState('');
  const [last,setLast] = useState('');
  const [area,setArea] = useState<Area>('FOH');
  const [color,setColor] = useState(colors[0]);
  const [photo,setPhoto] = useState<string>();
  const [requestLeader,setRequestLeader] = useState(false);
  const [mode,setMode] = useState<Mode>('employee');
  const [newPerson,setNewPerson] = useState<Person>();
  const [message,setMessage] = useState('');
  const actual = scene==='tour' && v2.data.toured ? 'pin' : scene;
  const page=steps[step];

  function haptic() {
    if (Platform.OS==='ios') void Haptics.selectionAsync().catch(()=>{});
  }
  function verify() {
    if(pin.length!==6) return;
    haptic();
    if(pin===demoPin || pin===leaderPin) { setMode(pin===leaderPin?'manager':'employee'); setScene('welcome'); }
    else setScene('unknown');
    setPin('');
  }
  function enroll() {
    if(!first.trim() || !last.trim()) {setMessage('Enter a first and last name to continue.');return;}
    setNewPerson({id:makeId(),first:first.trim(),last:last.trim(),area,role:'Team member',color,photo});
    setMode('employee');
    setMessage('');
    setScene('welcome');
  }
  if (!v2.ready || demo.starting) return <Screen><Brand /><Copy kind="heading">Opening Prized…</Copy></Screen>;

  return <Screen>
    <View style={styles.layout}>
      <View style={styles.header}>
        <Brand />
        {actual==='tour' && step>0 ?
          <IconButton label="Previous step" icon="back" onPress={()=>setStep(step-1)} /> : <Badge accent>Demo</Badge>}
      </View>
      {actual==='tour' && <>
        <GuideArt step={step} />
        <View style={{gap:5,alignItems:'center'}}>
          <Copy kind="eyebrow" color={p.red}>{step+1} / {steps.length}</Copy>
          <Copy kind="title" heading style={styles.center}>{page.title}</Copy>
          <Copy color={p.muted} style={styles.center}>{page.body}</Copy>
        </View>
        <Button label={page.label} icon="arrow" onPress={()=>{haptic(); if(step===steps.length-1)setScene('pin');else setStep(step+1);}}/>
        <View style={{alignSelf:'center'}}><TextButton label="Skip tour" onPress={()=>setScene('pin')}/></View>
      </>}
      {actual==='pin' && <>
        <View style={[styles.smallArt,{backgroundColor:p.rose}]}><Rosie mood="curious" compact /></View>
        <Copy heading kind="title" style={styles.center}>Enter your work PIN</Copy>
        <Copy color={p.muted} style={styles.center}>Employee demo {demoPin} · manager demo {leaderPin}. Use sample codes for the walkthrough.</Copy>
        <View accessibilityLabel={`${pin.length} of 6 digits entered`} style={styles.pinDots}>
          {Array.from({length:6},(_,i)=><View key={i} style={{width:15,height:15,borderRadius:8,
            backgroundColor:i<pin.length?p.red:p.card,borderWidth:1.5,borderColor:p.border}}/>)}
        </View>
        <View style={styles.keypad}>
          {keys.map((key,i)=>key ? <Pressable key={key} onPress={()=>{haptic();setPin((value)=>key==='delete'?value.slice(0,-1):(value+key).slice(0,6));}}
            accessibilityRole="button" accessibilityLabel={key==='delete'?'Delete digit':key}
            style={({pressed})=>[styles.key,{backgroundColor:p.card,borderColor:p.border,opacity:pressed?.65:1}]}>
            {key==='delete'?<Icon name="erase" color={p.text}/>:<Copy kind="heading">{key}</Copy>}
          </Pressable>:<View key={i} style={styles.key}/>)}
        </View>
        <Button label="Continue with PIN" disabled={pin.length!==6} onPress={verify}/>
      </>}
      {actual==='unknown' && <>
        <View style={[styles.smallArt,{backgroundColor:p.rose}]}><Rosie mood="oops" compact /></View>
        <Copy kind="title" heading>We couldn’t find you</Copy>
        <Copy color={p.muted}>Would you like to be added to the demo team? Rosie can get you set up.</Copy>
        <Button label="Add me to the demo" onPress={()=>setScene('enroll')}/>
        <Button label="Try another PIN" secondary onPress={()=>setScene('pin')}/>
      </>}
      {actual==='enroll' && <>
        <Copy kind="title" heading>Make yourself at home.</Copy>
        <Copy color={p.muted}>What should we call you when the shift gets busy?</Copy>
        <Field label="First name" maxLength={40} value={first} onChangeText={setFirst}/>
        <Field label="Last name" maxLength={40} value={last} onChangeText={setLast}/>
        <Choices>{(['FOH','BOH'] as const).map((value)=><Choice key={value} label={value==='FOH'?'Front of House':'Back of House'} selected={area===value} onPress={()=>setArea(value)}/>)}</Choices>
        <Copy kind="label">Put a face to the name</Copy>
        <Choices>{colors.map((item,i)=><Choice key={item} label={['Rose','Iris','Pine','Clay'][i]} selected={color===item} onPress={()=>setColor(item)}/>)}</Choices>
        <Avatar person={{id:'preview',first:first||'You',last,area,role:'Team member',color,photo}} size={60}/>
        <Button label="Choose profile photo" secondary onPress={async()=>{try{const chosen=await selectPhoto();if(chosen)setPhoto(chosen);}catch{setMessage('The photo could not be opened. Try another photo.');}}}/>
        <Choice label={requestLeader?'Leader access requested':'Request leader access'} selected={requestLeader} onPress={()=>setRequestLeader(!requestLeader)}/>
        <Copy kind="meta" color={p.muted}>Leader requests are for operator review. The manager demo PIN opens the sample leader tools.</Copy>
        {message && <Message text={message}/>}
        <Button label="Finish setup" onPress={enroll}/>
      </>}
      {actual==='welcome' && <>
        <View style={[styles.art,{backgroundColor:p.rose}]}><Rosie mood="cheer" /></View>
        <Copy kind="title" heading style={styles.center}>Welcome to Prized.</Copy>
        <Copy color={p.muted} style={styles.center}>{mode==='manager'?'Your sample leadership workspace is ready.':'You’re ready for your next shift.'}</Copy>
        <Button label={demo.syncing?'Opening…':'Open Prized'} icon="arrow" disabled={demo.syncing} onPress={()=>{void v2.start(mode,newPerson,requestLeader);}}/>
        <TextButton label="Back to PIN" onPress={()=>{setNewPerson(undefined);setScene('pin');}}/>
      </>}
    </View>
  </Screen>;
}

const styles=StyleSheet.create({
  layout:{width:'100%',maxWidth:470,alignSelf:'center',gap:14},
  header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',minHeight:43},
  center:{textAlign:'center'},
  art:{height:248,borderRadius:28,overflow:'hidden',alignItems:'center',justifyContent:'center'},
  smallArt:{height:100,borderRadius:22,alignItems:'center',justifyContent:'center',overflow:'hidden'},
  preview:{width:185,borderRadius:21,borderWidth:1,padding:11,gap:6,
    boxShadow:'0px 8px 22px #47162b23'},
  pinDots:{flexDirection:'row',justifyContent:'center',gap:9},
  keypad:{width:'100%',maxWidth:340,alignSelf:'center',flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:6},
  key:{width:'31.5%',minHeight:45,borderRadius:13,borderWidth:1,borderColor:'transparent',alignItems:'center',justifyContent:'center'},
});
