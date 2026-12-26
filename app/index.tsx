import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { demoPin, useDemo } from '../src/demo';
import { Icon } from '../src/icons';
import { Rosie, type Mood } from '../src/rosie';
import { Badge, Brand, Button, Copy, IconButton, Screen, TextButton, usePalette } from '../src/ui';

const tour: { title: string; detail: string; action: string; mood: Mood }[] = [
  { title: 'Hey there, I’m Rosie.', detail: 'I keep the floors clean. Let me show you where to find everything for your shift.', action: 'Meet Prized', mood: 'hello' },
  { title: 'Get ready for your shift.', detail: 'Today shows what’s coming up. Open Schedule for your hours or to check who’s working.', action: 'Continue', mood: 'curious' },
  { title: 'Pick up the Baton.', detail: 'Find your checklist by station and time of day. See what’s left and earn Moolah from bounties.', action: 'Continue', mood: 'focused' },
  { title: 'Stay in the loop.', detail: 'Open Team for announcements and shout-outs. Find rewards, training, and your profile in More.', action: 'Continue to sign in', mood: 'cheer' },
];

const keypad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'delete'];

function feedback(status: 'error' | 'success' | 'tap') {
  if (Platform.OS !== 'ios') return;
  if (status === 'tap') {
    void Haptics.selectionAsync().catch(() => {});
  } else {
    const type = status === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error;
    void Haptics.notificationAsync(type).catch(() => {});
  }
}

export default function Onboarding() {
  const { signIn, dark } = useDemo();
  const palette = usePalette();
  const [step, setStep] = useState(0);
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [verified, setVerified] = useState(false);
  const { height } = useWindowDimensions();
  const page = tour[step];
  const compact = !page && !verified;

  function enter(digit: string) {
    feedback('tap');
    setError(false);
    setPin((previous) => digit === 'delete' ? previous.slice(0, -1) : (previous + digit).slice(0, 6));
  }

  function verify() {
    if (pin !== demoPin) {
      setError(true);
      setPin('');
      feedback('error');
      return;
    }
    setVerified(true);
    setPin('');
    feedback('success');
  }

  const mood = verified ? 'cheer' : page?.mood ?? (error ? 'oops' : 'curious');

  return (
    <Screen>
      <View style={styles.layout}>
        <View style={styles.header}>
          <Brand />
          {step > 0 && !verified
            ? <IconButton label="Back" icon="back" onPress={() => { setError(false); setPin(''); setStep(step - 1); }} />
            : <Badge accent>Demo</Badge>}
        </View>
        <View style={[styles.hero, {
          height: compact ? 102 : height < 760 ? 219 : 292,
          backgroundColor: dark ? '#532636' : '#f4d6d6',
        }]}>
          <View style={{ width: compact ? '48%' : '100%', maxWidth: 390, height: '100%' }}>
            <Rosie mood={mood} compact={compact} />
          </View>
        </View>
        {page && (
          <View accessibilityLabel={`Tour step ${step + 1} of ${tour.length}`} style={styles.steps}>
            {tour.map((item, index) => <View key={item.title} style={{
              width: step === index ? 20 : 7, height: 7, borderRadius: 8,
              backgroundColor: step === index ? palette.red : palette.border,
            }} />)}
          </View>
        )}
        <View style={styles.message}>
          <Copy kind="title" heading style={styles.center}>{verified ? 'You’re in.' : page?.title ?? 'Enter your work PIN'}</Copy>
          <Copy color={palette.muted} style={styles.center}>
            {verified ? 'Ready for your shift? I’ll see you around.' : page?.detail ?? 'Sign in with the PIN you use at work.'}
          </Copy>
        </View>
        {compact && (
          <>
            <View style={styles.dots} accessibilityLabel={`${pin.length} of 6 digits entered`}>
              {keypad.slice(0, 6).map((key, index) => (
                <View key={key} style={[styles.dot, { borderColor: error ? palette.red : palette.border,
                  backgroundColor: index < pin.length ? palette.red : palette.card }]} />
              ))}
            </View>
            <Copy kind="meta" color={error ? palette.red : palette.muted} style={styles.center}>
              {error ? 'That PIN doesn’t match. Try the demo PIN 246810.' : 'Use demo PIN 246810 for this walkthrough.'}
            </Copy>
            <View style={styles.keypad}>
              {keypad.map((key) => key ? (
                <Pressable key={key} accessibilityRole="button" accessibilityLabel={key === 'delete' ? 'Delete digit' : key}
                  onPress={() => enter(key)} disabled={key === 'delete' && pin.length === 0}
                  style={({ pressed }) => [styles.key, { backgroundColor: key === 'delete' ? palette.subtle : palette.card,
                    borderColor: palette.border, opacity: pressed ? 0.65 : 1 }]}>
                  {key === 'delete' ? <Icon name="erase" color={palette.muted} /> :
                    <Copy kind="heading" style={{ fontWeight: '600' }}>{key}</Copy>}
                </Pressable>
              ) : <View key="spacer" style={styles.key} />)}
            </View>
          </>
        )}
        <View style={styles.actions}>
          <Button label={verified ? 'Open Prized' : page?.action ?? 'Sign in'} icon="arrow"
            disabled={compact && pin.length !== 6}
            onPress={verified ? signIn : page ? () => setStep(step + 1) : verify} />
          {page && <View style={{ alignSelf: 'center' }}>
            <TextButton label="Skip tour" onPress={() => setStep(tour.length)} />
          </View>}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  layout: { width: '100%', maxWidth: 470, alignSelf: 'center', gap: 14 },
  header: { minHeight: 45, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 },
  hero: { borderRadius: 30, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  message: { gap: 7, alignItems: 'center' },
  center: { textAlign: 'center' },
  steps: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginTop: 5 },
  actions: { gap: 2, marginTop: 4 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginTop: 2 },
  dot: { borderRadius: 8, width: 15, height: 15, borderWidth: 1.5 },
  keypad: { width: '100%', maxWidth: 340, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 6 },
  key: { width: '31.5%', minHeight: 45, justifyContent: 'center', alignItems: 'center', borderRadius: 13, borderWidth: 1, borderColor: 'transparent' },
});
