import { useState } from 'react';
import { View } from 'react-native';
import { Icon } from '../../src/icons';
import { Segments } from '../../src/segments';
import { Sheet } from '../../src/sheet';
import { shopItems, tagKey, type ShopItem } from '../../src/shop/model';
import { profileFont, ProfileTag, WallpaperPattern } from '../../src/shop/profile';
import { Badge, Button, Card, Copy, Row, Section, TextButton, usePalette } from '../../src/ui';
import { Field, Message, StatusNote } from '../../src/v2/components';
import { storeToday } from '../../src/v2/data';
import { useFeature } from '../../src/v2/navigation';
import { makeId, useV2, wallet } from '../../src/v2/state';

const tabs = ['Tags', 'Wallpapers', 'Fonts', 'Extras'] as const;
const categories = { Tags: 'Tag', Wallpapers: 'Wallpaper', Fonts: 'Font', Extras: 'Extra' } as const;
const descriptions = {
  Tags: 'Give your teammates something to remember you by.',
  Wallpapers: 'Pick the colors teammates see when they open your profile.',
  Fonts: 'A signature typeface for your profile name.',
  Extras: 'Give your profile a little more room.',
};

export default function Rewards() {
  const p = usePalette(), { data, update } = useV2(), open = useFeature();
  const profile = data.publicProfiles[data.person.id];
  const balance = wallet(data);
  const [tab, setTab] = useState<typeof tabs[number]>('Tags');
  const [selected, setSelected] = useState('');
  const [message, setMessage] = useState('');
  const [custom, setCustom] = useState(profile?.customTag ?? '');
  const [editingTag, setEditingTag] = useState(false);

  function purchase(item: ShopItem) {
    const id = makeId();
    if (update((current) => !current.mode || current.enabled.includes(item.id) || wallet(current) < item.price ? current : {
      ...current,
      enabled: [...current.enabled, item.id],
      balances: { ...current.balances, [current.person.id]: wallet(current) - item.price },
      orders: [{ id, title: item.title, price: item.price, date: storeToday() }, ...current.orders],
    })) {
      setSelected('');
      setMessage(`${item.title} redeemed.`);
    }
  }

  function equip(item: ShopItem, customTag?: string) {
    const field = item.category === 'Tag' ? 'tag' : item.category === 'Wallpaper' ? 'wallpaper' : 'font';
    if (item.id === 'custom-tag' && (!customTag || customTag.length < 2 || customTag.length > 26)) {
      setMessage('Use 2–26 characters for your tag.');
      return;
    }
    const updated = update((current) => {
      if (!current.mode || (item.price && !current.enabled.includes(item.id))) return current;
      const id = current.person.id;
      if (customTag) {
        const key = tagKey(customTag);
        const reserved = shopItems.some((product) => product.category === 'Tag' && tagKey(product.title) === key);
        const taken = Object.entries(current.publicProfiles).some(([person, value]) =>
          person !== id && value.customTag && tagKey(value.customTag) === key);
        if (reserved || taken) return current;
      }
      return { ...current, publicProfiles: { ...current.publicProfiles, [id]: {
        ...current.publicProfiles[id], [field]: item.id, ...(customTag ? { customTag } : {}),
      } } };
    });
    setMessage(updated ? 'Equipped on your team profile.' : 'That tag is already in use. Try a different name.');
    if (updated) setEditingTag(false);
  }

  function clear(field: 'tag' | 'font') {
    update((current) => ({ ...current, publicProfiles: { ...current.publicProfiles,
      [current.person.id]: { ...current.publicProfiles[current.person.id], [field]: undefined },
    } }));
    setMessage(field === 'font' ? 'System font restored.' : 'Profile tag removed.');
  }

  return <Sheet title="Moolah shop">
    <Card style={{backgroundColor:'#571e36',padding:19,gap:10}}>
      <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:8}}>
        <Copy kind="eyebrow" color="#F9CDDB">YOUR WALLET</Copy>
        <Icon name="bag" color="#F9CDDB" size={21}/>
      </View>
      <Copy kind="title" color="#FFFFFF" tabular>{balance} Moolah</Copy>
      <Copy color="#FCE0E9">Use what you earn to make your team profile yours.</Copy>
    </Card>
    <Segments options={tabs} value={tab} onChange={(value) => { setTab(value); setSelected(''); setMessage(''); }}/>
    {message && <Message text={message}/>}
    <Section title={tab}>
      <Copy kind="meta" color={p.muted}>{descriptions[tab]}</Copy>
      {shopItems.filter((item) => item.category === categories[tab]).map((item) => {
        const owned = item.price === 0 || data.enabled.includes(item.id);
        const confirms = selected === item.id;
        const equipped = (item.category === 'Tag' && profile?.tag === item.id)
          || (item.category === 'Wallpaper' && (profile?.wallpaper ?? 'classic') === item.id)
          || (item.category === 'Font' && profile?.font === item.id);
        return <Card key={item.id}>
          {item.category === 'Wallpaper' && <View style={{minHeight:88,padding:16,justifyContent:'flex-end',backgroundColor:item.color?.background}}>
            <WallpaperPattern item={item}/>
            <Copy kind="heading" color={item.color?.text}>{item.title}</Copy>
          </View>}
          <View style={{padding:14,gap:9}}>
            {item.category === 'Tag' && <ProfileTag item={item} text={item.id === 'custom-tag' ? profile?.customTag : undefined}/>}
            {item.category === 'Font' && <Copy kind="title" style={{fontFamily:profileFont(item)}}>Aa</Copy>}
            <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',flexWrap:'wrap',gap:6}}>
              {(item.id === 'custom-tag' || item.category === 'Font' || item.category === 'Extra') && <Copy kind="label" heading>{item.title}</Copy>}
              <Badge accent={equipped} tabular>{equipped ? 'Equipped' : owned ? 'Owned' : `${item.price} Moolah`}</Badge>
            </View>
            <Copy kind="meta" color={p.muted}>{item.detail}</Copy>
            {!owned && <Button label={confirms ? 'Confirm redemption' : `Redeem ${item.title}`}
              disabled={balance < item.price} secondary={!confirms} onPress={() => confirms ? purchase(item) : setSelected(item.id)}/>}
            {confirms && <TextButton label="Cancel redemption" onPress={() => setSelected('')}/>}
            {owned && item.id === 'custom-tag' && <>
              {editingTag ? <>
                <Field label="Your custom tag" value={custom} onChangeText={setCustom} maxLength={26}
                  placeholder="e.g. Waffle Fry Wizard" note="2–26 characters. Each custom title is reserved to one teammate in this demo."/>
                <Button label="Save and equip tag" onPress={() => equip(item, custom.normalize('NFKC').trim().replace(/\s+/g, ' '))}/>
              </> : <TextButton label={profile?.customTag ? 'Edit custom tag' : 'Create custom tag'} onPress={() => setEditingTag(true)}/>}
            </>}
            {owned && !equipped && item.id !== 'custom-tag' && item.category !== 'Extra' &&
              <TextButton label={`Equip ${item.title}`} onPress={() => equip(item)}/>}
            {owned && item.id === 'playlist' && <TextButton label="Open playlist" onPress={() => open('playlist')}/>}
          </View>
        </Card>;
      })}
      {tab === 'Tags' && profile?.tag && <TextButton label="Remove profile tag" onPress={() => clear('tag')}/>}
      {tab === 'Fonts' && profile?.font && <TextButton label="Use system font" onPress={() => clear('font')}/>}
    </Section>
    <Card><Row label="View my receipts" icon="document" onPress={() => open('receipts')}/></Card>
    <StatusNote text="Rewards appear on team profiles in this demo. Restaurant QR redemption and merchandise are planned once the store confirms how they should work."/>
  </Sheet>;
}
