import { Image, Platform, Pressable, StyleSheet, TextInput, View, type ImageURISource, type TextInputProps } from 'react-native';
import type { ReactNode, Ref } from 'react';
import { Badge, Copy, usePalette } from '../ui';
import { Icon, type IconName } from '../icons';
import { displayName, type Person } from './data';

function imageSource(uri: string): ImageURISource {
  const cacheable = Platform.OS === 'ios' && /^https:\/\/[^?#]+$/.test(uri);
  return { uri, ...(cacheable ? { cache: 'force-cache' } : {}) };
}

export function Avatar({ person, size = 44, onPress }: { person: Person; size?: number; onPress?:()=>void }) {
  const initials = ((person.first[0] ?? '') + (person.last[0] ?? '')).toUpperCase();
  const style = { width:size,height:size,borderRadius:size*0.36,backgroundColor:person.color,
    justifyContent:'center' as const,alignItems:'center' as const,overflow:'hidden' as const };
  const face = person.photo ? <Image source={imageSource(person.photo)} style={StyleSheet.absoluteFill} /> :
    <>
      <View style={{position:'absolute',backgroundColor:'#ffffff28',width:size*.7,height:size*.7,borderRadius:size,right:-size*.17,top:-size*.15}} />
      <View style={{position:'absolute',backgroundColor:'#18031831',width:size*.73,height:size*.73,borderRadius:size,left:-size*.24,bottom:-size*.18}} />
      <Copy kind="label" color="#ffffff" style={{fontSize:size*.36,lineHeight:size*.56,fontWeight:'800'}}>{initials}</Copy>
    </>;
  if (onPress) return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Open ${displayName(person)}’s profile`} style={style}>{face}</Pressable>;
  return <View style={style} accessibilityElementsHidden>{face}</View>;
}

export function Lead({ eyebrow,title,children,action }: { eyebrow?:string; title:string; children?:ReactNode; action?:ReactNode }) {
  const palette = usePalette();
  return (
    <View style={{gap:7}}>
      {!!eyebrow && <Copy kind="eyebrow" color={palette.red}>{eyebrow}</Copy>}
      <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12}}>
        <Copy kind="title" heading style={{flex:1}}>{title}</Copy>
        {action}
      </View>
      {children}
    </View>
  );
}

export function Field({ label,note,inputRef,...props }: TextInputProps & { label:string; note?:string; inputRef?:Ref<TextInput> }) {
  const p = usePalette();
  return <View style={{gap:6}}>
    <Copy kind="label">{label}</Copy>
    <TextInput ref={inputRef} accessibilityLabel={label} placeholderTextColor={p.muted}
      style={{minHeight:49,paddingHorizontal:13,paddingVertical:10,borderRadius:12,borderWidth:1,borderColor:p.outline,
        backgroundColor:p.card,color:p.text,fontSize:16,...(props.multiline ? {minHeight:92,textAlignVertical:'top' as const} : {})}}
      {...props} />
    {note && <Copy kind="meta" color={p.muted}>{note}</Copy>}
  </View>;
}

export function Choice({ label, selected, onPress }: {label:string; selected?:boolean; onPress:()=>void}) {
  const p = usePalette();
  return <Pressable accessibilityRole="button" accessibilityState={{selected}} onPress={onPress}
    style={({pressed})=>({minHeight:44,borderRadius:13,paddingHorizontal:12,paddingVertical:8,justifyContent:'center',
      borderWidth:1,borderColor:selected?p.red:p.border,backgroundColor:selected?p.rose:p.card,opacity:pressed?.74:1})}>
    <Copy kind="label" color={selected?p.red:p.text}>{label}</Copy>
  </Pressable>;
}

export function Choices({children}: {children:ReactNode}) {
  return <View style={{flexDirection:'row',flexWrap:'wrap',gap:7}}>{children}</View>;
}

export function StatusNote({text,icon='document'}:{text:string;icon?:IconName}) {
  const p = usePalette();
  return <View style={{flexDirection:'row',alignItems:'center',gap:9,padding:12,borderRadius:14,backgroundColor:p.subtle}}>
    <Icon name={icon} color={p.muted} size={17} />
    <Copy kind="meta" color={p.muted} style={{flex:1}}>{text}</Copy>
  </View>;
}

export function Message({text}: {text:string}) {
  const p = usePalette();
  return <View accessibilityRole="alert"><Copy kind="meta" color={p.red}>{text}</Copy></View>;
}

export const PhotoPair = ({before,after}: {before?:string;after?:string}) => {
  const p = usePalette();
  return <View style={{flexDirection:'row',gap:8}}>
    {[{label:'Before',uri:before},{label:'After',uri:after}].map(({label,uri},i)=><View key={label}
      style={{flex:1,minHeight:95,borderRadius:16,overflow:'hidden',justifyContent:'flex-end',padding:8,backgroundColor:uri ? (i?'#42685c':'#765b60'):p.subtle}}>
      {uri && !uri.startsWith('sample:') && <Image source={imageSource(uri)} style={StyleSheet.absoluteFill} resizeMode="cover" />}
      <Badge>{label}{uri?.startsWith('sample:') ? ' · sample' : !uri ? ' · pending' : ''}</Badge>
    </View>)}
  </View>;
};
