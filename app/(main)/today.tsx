import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { checklists, shifts, taskKey, useDemo } from '../../src/demo';
import { Icon } from '../../src/icons';
import { Badge, Brand, Card, Copy, Divider, Row, Screen, Section, TextButton, usePalette } from '../../src/ui';

export default function Today() {
  const router = useRouter();
  const palette = usePalette();
  const demo = useDemo();
  const shift = shifts[0];
  const checklist = checklists['Front of House']['Mid shift'];
  const remaining = checklist.filter((task) => !demo.tasks[taskKey('Front of House', 'Mid shift', task)]).length;

  return (
    <Screen>
      <View style={styles.top}>
        <Brand />
        <View style={styles.topActions}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Rewards, ${demo.balance} Moolah`}
            onPress={() => router.push('/rewards')} style={[styles.wallet, { backgroundColor: palette.rose }]}>
            <Icon name="star" color={palette.red} size={15} />
            <Copy kind="meta" color={palette.red} style={{ fontWeight: '800' }}>{demo.balance} Moolah</Copy>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="My profile" onPress={() => router.push('/profile')}
            style={[styles.avatar, { backgroundColor: palette.subtle }]}>
            <Copy kind="label" color={palette.red}>A</Copy>
          </Pressable>
        </View>
      </View>

      <View style={{ gap: 4 }}>
        <Copy kind="eyebrow" color={palette.red}>TUESDAY, MAY 19</Copy>
        <Copy kind="title" heading>Hey, Avery.</Copy>
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel={`Next shift, ${shift.time}, ${shift.position}. View schedule`}
        onPress={() => router.navigate('/schedule')}
        style={({ pressed }) => [styles.shift, { opacity: pressed ? 0.88 : 1 }]}>
        <View style={styles.orbit} pointerEvents="none">
          <Svg width="100%" height="100%" viewBox="0 0 190 190">
            {[32, 48, 64, 80, 96].map((radius) => (
              <Circle key={radius} cx={116} cy={91} r={radius} stroke="#ffe0df" strokeWidth="1" opacity="0.24" fill="none" />
            ))}
            <Path d="M113 39v104m-52-52h104" stroke="#ffe0df" strokeWidth="1" opacity="0.25" fill="none" />
            <Circle cx="116" cy="91" r="5" fill="#ffd0d6" opacity="0.75" />
            <Circle cx="171" cy="55" r="3" fill="#ffe0df" opacity="0.65" />
          </Svg>
        </View>
        <View style={styles.shiftLabel}>
          <Icon name="schedule" color="#fff0ec" size={17} />
          <Copy kind="eyebrow" color="#ffe1e4">YOUR NEXT SHIFT</Copy>
        </View>
        <View style={{ marginTop: 14, gap: 6 }}>
          <Copy kind="heading" color="#fff9f6" style={{ fontSize: 35, lineHeight: 40, letterSpacing: -1.2 }}>{shift.time}</Copy>
          <Copy kind="label" color="#fff0ec">{shift.area} · {shift.position}</Copy>
        </View>
        <View style={styles.shiftFooter}>
          <Copy kind="label" color="#fff9f6">View schedule</Copy>
          <View style={styles.arrow}><Icon name="arrow" color="#fff9f6" size={20} /></View>
        </View>
      </Pressable>

      <Section title="For your shift">
        <Card>
          <Row label="Continue Baton" detail={remaining === 0 ? 'Mid-shift checklist complete' : `Front of House · ${remaining} left in Mid shift`}
            icon="baton" onPress={() => router.navigate('/baton')} />
          <Divider />
          <Row label="Running late or calling off?" detail="Contact the leadership team" icon="alert"
            onPress={() => router.push({ pathname: '/request', params: { kind: 'call-off' } })} />
          <Divider />
          <Row label={demo.training ? 'Training complete' : 'Your training'} detail="Guest handoff refresher" icon="book"
            onPress={() => router.push('/training')} />
        </Card>
      </Section>

      <Section title="Around the team" action={<TextButton label="Team feed" onPress={() => router.navigate('/team')} />}>
        <Card>
          <Row label="Friday team huddle" detail="Announcement from Waterfront Leadership" icon="megaphone"
            onPress={() => router.navigate('/team')} />
          <Divider />
          <Row label="Give a shout-out" detail="Recognize a teammate" icon="heart"
            onPress={() => router.push({ pathname: '/request', params: { kind: 'shout-out' } })} />
        </Card>
      </Section>
      <Badge>Waterfront demo</Badge>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' },
  topActions: { flexDirection: 'row', gap: 7, alignItems: 'center' },
  wallet: { minHeight: 44, flexDirection: 'row', gap: 5, alignItems: 'center', paddingHorizontal: 9, borderRadius: 20 },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  shift: { borderRadius: 27, padding: 20, gap: 3, overflow: 'hidden', backgroundColor: '#9b2044' },
  shiftLabel: { flexDirection: 'row', gap: 7, alignItems: 'center' },
  orbit: { position: 'absolute', width: 190, height: 190, right: -15, top: -22 },
  shiftFooter: { marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  arrow: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffffff26' },
});
