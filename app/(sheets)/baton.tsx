import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { groups, phases, taskKey, useDemo, type Group, type Phase } from '../../src/demo';
import { Icon } from '../../src/icons';
import { Badge, Button, Card, Copy, Divider, Progress, Section, usePalette } from '../../src/ui';
import { Segments } from '../../src/segments';
import { Sheet } from '../../src/sheet';
import { PhotoPair } from '../../src/v2/components';
import { useFeature } from '../../src/v2/navigation';
import { displayName } from '../../src/v2/data';
import { roster, useV2 } from '../../src/v2/state';

const modes = ['Checklists', 'Bounties'] as const;

export default function Baton() {
  const { tasks, toggleTask, catalog } = useDemo();
  const { checklists } = catalog;
  const {data}=useV2(),open=useFeature();
  const palette = usePalette();
  const people = roster(data);
  const {view}=useLocalSearchParams<{view?:string}>();
  const [mode, setMode] = useState<typeof modes[number]>(view==='Bounties'?'Bounties':'Checklists');
  const [group, setGroup] = useState<Group>('Front of House');
  const [phase, setPhase] = useState<Phase>('Mid shift');
  const list = checklists[group][phase];
  const checklistKeys = list.map((task) => taskKey(group, phase, task));
  const done = checklistKeys.filter((key) => tasks[key]).length;

  return (
    <Sheet title="Baton" subtitle="Shift checklists and bounties">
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
              <Badge accent tabular>{done} of {list.length} done</Badge>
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
                      aria-checked={checked} onPress={() => toggleTask(key, checklistKeys)}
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
        <Section title="Bounties">
          <Button label="Post a bounty" icon="plus" onPress={()=>open('bounty-editor')}/>
          {data.bounties.map((bounty)=>{
            const claimant = people.find((person)=>person.id===bounty.claimant);
            return (
            <Card key={bounty.id} style={{padding:15,gap:10}}>
              <Badge accent>{bounty.status} · {bounty.points} Moolah</Badge>
              <Copy kind="heading">{bounty.title}</Copy><Copy color={palette.muted}>{bounty.body}</Copy>
              {claimant && <Copy kind="meta" color={palette.muted}>{bounty.status==='Completed'?'Completed by':'Claimed by'} {displayName(claimant)}</Copy>}
              <PhotoPair before={bounty.before} after={bounty.after}/>
              <Button label="View bounty" secondary onPress={()=>open('bounty-editor',{id:bounty.id})}/>
            </Card>
          );})}
        </Section>
      )}
    </Sheet>
  );
}
