import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { coworkers, posts, useDemo } from '../../src/demo';
import { Icon } from '../../src/icons';
import { Badge, Card, Copy, Divider, IconButton, Row, Screen, Section, Segments, TextButton, Title, usePalette } from '../../src/ui';

const views = ['Feed', 'Directory'] as const;

export default function Team() {
  const router = useRouter();
  const palette = usePalette();
  const { likes, toggleLike, requests } = useDemo();
  const [view, setView] = useState<typeof views[number]>('Feed');
  const entries = [
    ...requests.flatMap((request, index) => {
      if (request.kind !== 'shout-out' && request.kind !== 'post') return [];
      const shoutOut = request.kind === 'shout-out';
      return [{ id: `demo-${index}`, author: 'Avery', initials: 'AV', title: shoutOut ? 'A team shout-out' : 'Team update',
        type: shoutOut ? 'Shout-out' : 'Post', time: 'Just now', body: request.details }];
    }).reverse(),
    ...posts,
  ];

  return (
    <Screen>
      <Title title="Team" subtitle="Waterfront" action={
        <IconButton label="New team post" icon="plus" onPress={() => router.push({ pathname: '/request', params: { kind: 'post' } })} />
      } />
      <Segments options={views} value={view} onChange={setView} />
      {view === 'Feed' ? (
        <Section title="Latest" action={
          <TextButton label="Give a shout-out" onPress={() => router.push({ pathname: '/request', params: { kind: 'shout-out' } })} />
        }>
          <View style={{ gap: 12 }}>
            {entries.map((post) => {
              const liked = likes.includes(post.id);
              return (
                <Card key={post.id} style={{ gap: 13, padding: 15 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <View style={{ alignItems: 'center', justifyContent: 'center', backgroundColor: palette.rose, borderRadius: 18, width: 36, height: 36 }}>
                      <Copy kind="meta" color={palette.red} style={{ fontWeight: '800' }}>{post.initials}</Copy>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Copy kind="label">{post.author}</Copy>
                      <Copy kind="meta" color={palette.muted}>{post.time}</Copy>
                    </View>
                  </View>
                  <Badge accent={post.type === 'Announcement'}>{post.type}</Badge>
                  <View style={{ gap: 4 }}>
                    <Copy kind="heading" heading>{post.title}</Copy>
                    <Copy color={palette.muted}>{post.body}</Copy>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel={`${liked ? 'Remove reaction from' : 'React to'} ${post.title}`}
                    aria-selected={liked} onPress={() => toggleLike(post.id)}
                    style={{ alignSelf: 'flex-start', minHeight: 44, minWidth: 75, paddingHorizontal: 10,
                      flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
                      borderRadius: 15, backgroundColor: liked ? palette.rose : palette.subtle }}>
                    <Icon name="heart" color={liked ? palette.red : palette.muted} size={17} />
                    <Copy kind="meta" color={liked ? palette.red : palette.muted}>{liked ? '1 like' : 'Like'}</Copy>
                  </Pressable>
                </Card>
              );
            })}
          </View>
        </Section>
      ) : (
        <Section title="Team directory">
          <Card>
            {coworkers.map((person, index) => (
              <View key={person.name}>
                {index > 0 && <Divider />}
                <Row label={person.name} detail={person.role} icon="team" />
              </View>
            ))}
          </Card>
        </Section>
      )}
    </Screen>
  );
}
