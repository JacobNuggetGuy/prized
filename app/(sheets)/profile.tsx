import { View } from 'react-native';
import { useDemo } from '../../src/demo';
import { Sheet } from '../../src/sheet';
import { Badge, Card, Copy, Divider, Row, Section, usePalette } from '../../src/ui';

export default function Profile() {
  const palette = usePalette();
  const { balance, purchases, claimed, requests } = useDemo();

  return (
    <Sheet title="My profile">
      <Card style={{ padding: 18, gap: 9 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: palette.rose, alignItems: 'center', justifyContent: 'center' }}>
            <Copy kind="heading" color={palette.red}>A</Copy>
          </View>
          <View style={{ flex: 1 }}>
            <Copy kind="heading" heading>Avery</Copy>
            <Copy color={palette.muted}>Front of House</Copy>
          </View>
        </View>
        <Badge accent>{balance} Moolah</Badge>
        <Copy kind="meta" color={palette.muted}>Favorite station · Front counter</Copy>
        <Copy kind="meta" color={palette.muted}>Interests · Cooking and photography</Copy>
      </Card>

      <Section title="Recognition">
        <Card>
          <Row label="Bronze streak badge" detail="Best streak: 12 days" icon="star" />
          <Divider />
          <Row label="Shout-outs given" detail={String(requests.filter((item) => item.kind === 'shout-out').length)} icon="heart" />
          <Divider />
          <Row label="Bounties claimed" detail={String(claimed.length)} icon="baton" />
        </Card>
      </Section>

      <Section title="Private records">
        <Card>
          <Row label="My forms" detail="No assigned forms in this demo" icon="document" />
          <Divider />
          <Row label="My infractions" detail="No sample infractions in the last 90 days" icon="lock" />
          <Divider />
          <Row label="My receipts" detail={purchases.length ? purchases.join(', ') : 'No shop purchases yet'} icon="bag" />
        </Card>
      </Section>
    </Sheet>
  );
}
