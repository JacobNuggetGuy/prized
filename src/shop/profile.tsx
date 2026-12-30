import type { ReactNode } from 'react';
import { Platform, View } from 'react-native';
import { useDemo } from '../demo';
import { Card, Copy, usePalette, useStaticPalette } from '../ui';
import { Avatar } from '../v2/components';
import { displayName, type Person } from '../v2/data';
import { useV2 } from '../v2/state';
import { shopItem, type PublicProfile, type ShopItem } from './model';

export function profileFont(item?: ShopItem) {
  if (item?.font === 'editorial') return Platform.OS === 'ios' ? 'Georgia' : 'serif';
  if (item?.font === 'mono') return Platform.OS === 'ios' ? 'Menlo' : 'monospace';
}

function mixColor(background: string, tint: string, amount: number) {
  const channel = (offset: number) => {
    const base = parseInt(background.slice(offset, offset + 2), 16);
    const accent = parseInt(tint.slice(offset, offset + 2), 16);
    return Math.round(base + (accent - base) * amount).toString(16).padStart(2, '0');
  };
  return '#' + [1, 3, 5].map(channel).join('');
}

export function useProfileBackground(profile?: PublicProfile) {
  const base = useStaticPalette().bg;
  const { data } = useV2();
  const dark = useDemo().dark || data.profile.theme === 'Midnight';
  const wallpaper = shopItem(profile?.wallpaper);
  return wallpaper?.color && wallpaper.id !== 'classic' ? mixColor(base, wallpaper.color.accent, dark ? 0.10 : 0.13) : undefined;
}

export function ProfileTag({ item, text }: { item?: ShopItem; text?: string }) {
  const color = item?.color;
  if (!color) return null;
  return <View style={{ alignSelf: 'flex-start', paddingVertical: 5, paddingHorizontal: 11,
    borderRadius: 9, borderCurve: 'continuous', backgroundColor: color.background }}>
    <Copy kind="meta" color={color.text} style={{fontWeight:'700'}}>{text || item.title}</Copy>
  </View>;
}

export function WallpaperPattern({item}: {item: ShopItem}) {
  const color = item.color;
  if (!color) return null;
  return <View pointerEvents="none" aria-hidden accessibilityElementsHidden style={{position:'absolute',inset:0,overflow:'hidden'}}>
    <View style={{position:'absolute',width:210,height:210,borderRadius:105,backgroundColor:color.accent,opacity:0.26,right:-45,top:-118}}/>
    <View style={{position:'absolute',width:142,height:142,borderRadius:71,borderWidth:1,borderColor:color.accent,opacity:0.75,right:5,top:7}}/>
    <View style={{position:'absolute',width:115,height:115,borderRadius:58,backgroundColor:color.accent,opacity:0.16,right:-32,bottom:-60}}/>
  </View>;
}

export function ProfileHero({ person, profile, subtitle, onPhoto, children }: {
  person: Person; profile?: PublicProfile; subtitle: string; onPhoto?: () => void; children?: ReactNode;
}) {
  const p = usePalette();
  const wallpaper = shopItem(profile?.wallpaper);
  const color = wallpaper?.color;
  const tag = shopItem(profile?.tag);
  return <Card style={{backgroundColor:color?.background ?? p.card}}>
    {wallpaper && <WallpaperPattern item={wallpaper}/>}
    <View style={{padding:17,gap:12}}>
      <View style={{flexDirection:'row',alignItems:'center',gap:13}}>
        <Avatar person={person} size={67} onPress={onPhoto}/>
        <View style={{flex:1,gap:5}}>
          <Copy heading kind="heading" color={color?.text} style={{fontFamily:profileFont(shopItem(profile?.font)),fontSize:28,lineHeight:34}}>{displayName(person)}</Copy>
          <Copy color={color?.text ?? p.muted}>{subtitle}</Copy>
          <ProfileTag item={tag} text={tag?.id === 'custom-tag' ? profile?.customTag : undefined}/>
        </View>
      </View>
      {children}
    </View>
  </Card>;
}
