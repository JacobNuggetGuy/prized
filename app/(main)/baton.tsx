import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { bounties, checklists, groups, phases, taskKey, useDemo, type Group, type Phase } from '../../src/demo';
import { Icon } from '../../src/icons';
import { Badge, Button, Card, Copy, Divider, Progress, Screen, Section, Segments, Title, usePalette } from '../../src/ui';

const modes = ['Checklists', 'Bounties'] as const;

export default function Baton() {
  const { tasks, toggleTask, claimed, claim } = useDemo();
  const palette = usePalette();
  const [mode, setMode] = useState<typeof modes[number]>('Checklists');
  const [group, setGroup] = useState<Group>('Front of House');
  const [phase, setPhase] = useState<Phase>('Mid shift');
  const list = checklists[group][phase];
  const done = list.filter((task) => tasks[taskKey(group, phase, task)]).length;

  return (
    <Screen>
      <Title title="Baton" subtitle="Shift checklists and bounties" />
      <Segments options={modes} value={mode} onChange={setMode} />
      {mode === 'Checklists' ? (
        <>
          <View style={{ gap: 10 }}>
            <Segments options={groups} value={group} onChange={setGroup} />
            <Segments options={phases} value={phase} onChange={setPhase} />
          </View>
          <Card style={{ padding: 18, gap: 12 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <Copy kind="heading" heading>{phase} checklist</Copy>
              <Badge accent>{done} of {list.length} done</Badge>
            </View>
            <Progress value={done / list.length} label="Checklist progress" />
          </Card>
          <Section title="Tasks">
            <Card>
              {list.map((task, index) => {
                const key = taskKey(group, phase, task);
                const checked = !!tasks[key];
                return (
                  <View key={task}>
                    {index > 0 && <Divider />}
                    <Pressable accessibilityRole="checkbox" accessibilityLabel={task}
                      aria-checked={checked} onPress={() => toggleTask(key)}
                      style={({ pressed }) => ({
                        minHeight: 59, flexDirection: 'row', alignItems: 'center', gap: 11,
                        paddingHorizontal: 15, paddingVertical: 10, backgroundColor: pressed ? palette.subtle : palette.card,
                      })}>
                      <View style={{ width: 25, height: 25, borderRadius: 9, borderWidth: 1.5,
                        borderColor: checked ? palette.red : palette.border, backgroundColor: checked ? palette.red : 'transparent',
                        alignItems: 'center', justifyContent: 'center' }}>
                        {checked && <Icon name="check" size={16} color={palette.redOn} />}
                      </View>
                      <Copy kind="label" color={checked ? palette.muted : palette.text} style={{ flex: 1 }}>{task}</Copy>
                    </Pressable>
                  </View>
                );
              })}
            </Card>
          </Section>
        </>
      ) : (
        <Section title="Open bounties">
          <View style={{ gap: 12 }}>
            {bounties.map((bounty) => (
              <Card key={bounty.title} style={{ padding: 15, gap: 10 }}>
                <Badge accent>{bounty.value} Moolah</Badge>
                <Copy kind="heading">{bounty.title}</Copy>
                <Copy color={palette.muted}>{bounty.note}</Copy>
                <Button label={claimed.includes(bounty.title) ? 'Claimed' : 'Claim bounty'} disabled={claimed.includes(bounty.title)}
                  secondary onPress={() => claim(bounty.title)} />
              </Card>
            ))}
          </View>
        </Section>
      )}
    </Screen>
  );
}
