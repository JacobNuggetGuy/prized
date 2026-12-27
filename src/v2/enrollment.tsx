import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, View, type ScrollView, type TextInput } from 'react-native';
import { Rosie, useReduceMotion, type Mood } from '../rosie';
import { Brand, Button, Card, Copy, IconButton, Row, Screen, TextButton, usePalette } from '../ui';
import { Avatar, Field, Message } from './components';
import { areaNames, type Area, type Person } from './data';
import { selectPhoto } from './photo';
import { makeId } from './state';

const steps = [
  { label: 'YOUR NAME', title: 'What should I call you?', mood: 'curious' },
  { label: 'YOUR PHOTO', title: 'Put a face to the name.', mood: 'cheer' },
  { label: 'YOUR TEAM', title: 'Where do you work?', mood: 'focused' },
] satisfies { label: string; title: string; mood: Mood }[];

export function Enrollment({ onBack, onFinish }: { onBack: () => void; onFinish: (person: Person, requestLeader: boolean) => void }) {
  const p = usePalette();
  const reduce = useReduceMotion();
  const [step, setStep] = useState(0);
  const [first, setFirst] = useState('');
  const [last, setLast] = useState('');
  const [photo, setPhoto] = useState<string>();
  const [area, setArea] = useState<'FOH' | 'BOH'>();
  const [requestLeader, setRequestLeader] = useState(false);
  const [message, setMessage] = useState('');
  const [choosing, setChoosing] = useState(false);
  const lastInput = useRef<TextInput>(null);
  const scroll = useRef<ScrollView>(null);
  const appear = useRef(new Animated.Value(1)).current;
  const page = steps[step];
  const person = { first: first.trim(), last: last.trim(), area: area ?? 'FOH', role: 'Team member', color: '#a63757', photo } as const;

  useEffect(() => {
    if (reduce) { appear.setValue(1); return; }
    appear.setValue(0);
    const animation = Animated.timing(appear, { toValue: 1, duration: 240, useNativeDriver: Platform.OS !== 'web' });
    animation.start();
    return () => animation.stop();
  }, [appear, reduce, step]);

  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [step]);

  function back() {
    setMessage('');
    if (step === 0) onBack();
    else setStep(step - 1);
  }
  function next() {
    if (step === 0 && (!first.trim() || !last.trim())) { setMessage('Enter a first and last name to continue.'); return; }
    if (step === 2 && !area) { setMessage('Choose Front of House or Back of House.'); return; }
    if (Platform.OS === 'ios') void Haptics.selectionAsync().catch(() => {});
    setMessage('');
    if (step < 2) setStep(step + 1);
    else onFinish({ ...person, id: makeId() }, requestLeader);
  }
  async function choosePhoto() {
    setChoosing(true); setMessage('');
    try {
      const chosen = await selectPhoto();
      if (chosen) setPhoto(chosen);
    } catch {
      setMessage('The photo could not be opened. You can try another or continue with initials.');
    } finally {
      setChoosing(false);
    }
  }

  return <Screen scrollRef={scroll}><View style={styles.layout}>
    <View style={styles.header}>
      <Brand/>
      <IconButton label="Previous setup step" icon="back" onPress={back}/>
    </View>
    <View accessibilityLabel={`Step ${step + 1} of ${steps.length}, ${page.label}`} style={{ gap: 9 }}>
      <View style={styles.header}>
        <Copy kind="eyebrow" color={p.red}>{page.label}</Copy>
        <Copy kind="meta" color={p.muted}>{step + 1} of {steps.length}</Copy>
      </View>
      <View style={styles.track}>
        {steps.map(({ label }, index) => <View key={label} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: index <= step ? p.red : p.border }}/>) }
      </View>
    </View>
    <Animated.View style={{ gap: 14, opacity: appear, transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
      <View style={[styles.scene, { backgroundColor: p.rose, flexDirection: step === 1 ? 'row' : 'row-reverse' }]}>
        <View style={{ width: 108, height: 84 }}><Rosie mood={page.mood} compact/></View>
        <View style={{ flex: 1, gap: 3 }}>
          <Copy kind="label" color={p.red}>Rosie</Copy>
          <Copy kind="meta">{step === 0 ? 'I’ll make sure the team knows your name.' : step === 1 ? `Looking good, ${first.trim()}!` : 'Let’s get you to the right part of the floor.'}</Copy>
        </View>
      </View>
      <Copy kind="title" heading>{page.title}</Copy>
      {step === 0 && <>
        <Copy color={p.muted}>Your name appears in the team directory.</Copy>
        <Field label="First name" maxLength={40} value={first} onChangeText={(value) => { setFirst(value); setMessage(''); }} autoCapitalize="words"
          autoComplete="given-name" returnKeyType="next" onSubmitEditing={() => lastInput.current?.focus()}/>
        <Field label="Last name" inputRef={lastInput} maxLength={40} value={last} onChangeText={(value) => { setLast(value); setMessage(''); }}
          autoCapitalize="words" autoComplete="family-name" returnKeyType="next" onSubmitEditing={next}/>
      </>}
      {step === 1 && <>
        <Copy color={p.muted}>Add a profile photo or keep your initials. You can change it anytime.</Copy>
        <Card style={{ alignItems: 'center', gap: 12, padding: 17 }}>
          <Avatar person={{ ...person, id: 'preview' }} size={80}/>
          <Copy kind="label">{person.first} {person.last}</Copy>
          <Button label={choosing ? 'Opening photos…' : photo ? 'Change photo' : 'Choose profile photo'} disabled={choosing}
            secondary icon="team" onPress={choosePhoto}/>
          {photo && <TextButton label="Use initials" onPress={() => setPhoto(undefined)}/>}
        </Card>
      </>}
      {step === 2 && <>
        <Copy color={p.muted}>Choose your usual area. You’ll still see the whole team in Prized.</Copy>
        <View style={{ gap: 7 }}>
          {(['FOH', 'BOH'] as const).map((value) => <Card key={value} style={{ backgroundColor: area === value ? p.rose : p.card }}>
            <Row label={areaNames[value]} detail={value === 'FOH' ? 'Counter, drive-through, and dining room' : 'Kitchen, prep, and dishes'}
              icon={value === 'FOH' ? 'team' : 'baton'} selected={area === value}
              trailing={<Copy kind="label" color={p.red}>{area === value ? '✓' : '○'}</Copy>} onPress={() => { setArea(value); setMessage(''); }}/>
          </Card>)}
        </View>
        <Card><Row label="Request leader access" icon="lock" selected={requestLeader}
          detail={requestLeader ? 'Requested for operator review in the demo' : 'Optional'}
          trailing={<Copy kind="label" color={p.red}>{requestLeader ? '✓' : '○'}</Copy>} onPress={() => setRequestLeader(!requestLeader)}/></Card>
      </>}
      {message ? <Message text={message}/> : null}
      <Button label={step === 2 ? 'Finish setup' : 'Continue'} icon="arrow" disabled={choosing} onPress={next}/>
    </Animated.View>
  </View></Screen>;
}

const styles = StyleSheet.create({
  layout: { width: '100%', maxWidth: 470, alignSelf: 'center', gap: 17 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  track: { flexDirection: 'row', gap: 5 },
  scene: { borderRadius: 22, gap: 8, alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7 },
});
