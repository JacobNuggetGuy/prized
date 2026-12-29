import { useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import { FlatList, Platform, StyleSheet, View, type ListRenderItem } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Copy, Divider, Row, Section, SyncFeedback, TextButton, space, usePalette } from '../../../src/ui';
import { Segments } from '../../../src/segments';
import { Choices, Choice } from '../../../src/v2/components';
import { displayName, type FeedItem, type Person } from '../../../src/v2/data';
import { FeedCard, EmptyFeed } from '../../../src/v2/feed';
import { useFeature } from '../../../src/v2/navigation';
import { roster, useV2 } from '../../../src/v2/state';
import { useTabScrollToTop } from '../../../src/scroll-to-top';

const tabs = ['Feed', 'Directory'] as const;
const filters = ['All', 'Shout-outs', 'Bounties', 'Songs', 'Posts'] as const;
type TeamRow = { kind: 'feed'; id: string; post: FeedItem } | { kind: 'person'; id: string; person: Person };

export default function Team() {
  const { data } = useV2(), open = useFeature(), router = useRouter();
  const palette = usePalette(), insets = useSafeAreaInsets();
  const [tab, setTab] = useState<typeof tabs[number]>('Feed');
  const [filter, setFilter] = useState<typeof filters[number]>('All');
  const list = useRef<FlatList<TeamRow>>(null);
  useTabScrollToTop(list);

  const people = useMemo(() => roster(data).map((person): TeamRow => ({
    kind: 'person', id: 'person:' + person.id, person,
  })), [data.person]);
  const entries = useMemo(() => data.feed.filter((post) => filter === 'All' ||
    (filter === 'Posts' ? ['Post', 'Announcement'].includes(post.type) :
      filter === 'Shout-outs' ? post.type === 'Shout-out' :
      filter === 'Bounties' ? post.type === 'Bounty' : post.type === 'Song'))
    .map((post): TeamRow => ({ kind: 'feed', id: 'feed:' + post.id, post })), [data.feed, filter]);

  const render: ListRenderItem<TeamRow> = ({ item, index }) => item.kind === 'feed' ?
    <View style={styles.post}><FeedCard post={item.post}/></View> :
    <View style={{ backgroundColor: palette.card }}>
      {index > 0 && <Divider/>}
      <Row label={displayName(item.person)} detail={item.person.role} icon="team" onPress={() => open('person', { id: item.person.id })}/>
    </View>;

  return <FlatList ref={list} data={tab === 'Feed' ? entries : people} keyExtractor={(item) => item.id} renderItem={render}
    style={{ backgroundColor: palette.bg }}
    contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, space.lg) + space.sm }]}
    contentInsetAdjustmentBehavior="automatic" automaticallyAdjustsScrollIndicatorInsets
    keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
    ListHeaderComponent={<View style={styles.header}>
      <SyncFeedback/>
      <Segments options={tabs} value={tab} onChange={setTab}/>
      {tab === 'Feed' ? <>
        <Choices>{filters.map((item) => <Choice key={item} label={item} selected={filter === item} onPress={() => setFilter(item)}/>)}</Choices>
        <View style={styles.section}>
          <Copy kind="heading" heading>Latest</Copy>
          <TextButton label="Shout-outs" onPress={() => open('shoutouts')}/>
        </View>
      </> : <Copy kind="heading" heading>Team directory</Copy>}
    </View>}
    ListEmptyComponent={tab === 'Feed' ? <EmptyFeed/> : null}
    ListFooterComponent={<View style={styles.footer}>
      <Section title="Around Waterfront"><Card>
        <Row label="Team calendar" icon="schedule" onPress={() => open('calendar')}/><Divider/>
        <Row label="Team Slack" icon="chat" onPress={() => router.push({ pathname: '/resources', params: { section: 'slack' } })}/>
      </Card></Section>
    </View>}/>;
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 660, alignSelf: 'center', paddingHorizontal: space.inset, paddingTop: space.inset },
  header: { gap: space.inset, paddingBottom: space.inset },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  post: { marginBottom: space.md },
  footer: { marginTop: space.section },
});
