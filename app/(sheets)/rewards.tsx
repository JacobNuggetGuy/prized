import { useState } from 'react';
import { View } from 'react-native';
import { rewards, useDemo } from '../../src/demo';
import { Sheet } from '../../src/sheet';
import { Badge, Button, Card, Copy, Section, usePalette } from '../../src/ui';

export default function Rewards() {
  const { balance, purchases, purchase } = useDemo();
  const palette = usePalette();
  const [pending, setPending] = useState<string | null>(null);

  return (
    <Sheet title="Moolah shop" subtitle="Spend your sample Moolah on profile tags.">
      <Badge accent>{balance} Moolah available</Badge>
      <Section title="Prize Tags">
        <View style={{ gap: 12 }}>
          {rewards.map((reward) => {
            const owned = purchases.includes(reward.title);
            const confirming = pending === reward.title && !owned;
            return (
              <Card key={reward.title} style={{ padding: 14, gap: 8 }}>
                <Copy kind="heading">{reward.title}</Copy>
                <Copy color={palette.muted}>{reward.note}</Copy>
                {confirming && <Copy color={palette.muted}>Redeem for {reward.value} Moolah?</Copy>}
                <Button label={owned ? 'Redeemed' : balance < reward.value ? `${reward.value} Moolah required` :
                  confirming ? 'Confirm redemption' : `Redeem for ${reward.value} Moolah`}
                  disabled={owned || balance < reward.value} secondary={!confirming}
                  onPress={() => {
                    if (confirming) { purchase(reward.title); setPending(null); }
                    else setPending(reward.title);
                  }} />
                {confirming && <Button label="Cancel" secondary onPress={() => setPending(null)} />}
              </Card>
            );
          })}
        </View>
      </Section>
    </Sheet>
  );
}
