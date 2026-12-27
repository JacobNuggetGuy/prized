import { useState } from 'react';
import { Sheet } from '../../src/sheet';
import { Badge, Button, Card, Copy, Row, Section, usePalette } from '../../src/ui';
import { Choice, Choices, Message, StatusNote } from '../../src/v2/components';
import { products, storeToday } from '../../src/v2/data';
import { useFeature } from '../../src/v2/navigation';
import { makeId, useV2, wallet } from '../../src/v2/state';

export default function Rewards() {
  const p=usePalette(),{data,update}=useV2(),open=useFeature(),[selected,setSelected]=useState(''),[message,setMessage]=useState('');
  const balance=wallet(data);
  const purchase=(item:typeof products[number])=>{
    const id=makeId();
    if(update((current)=>current.enabled.includes(item.id)||wallet(current)<item.price?current:({
      ...current,enabled:[...current.enabled,item.id],balances:{...current.balances,[current.person.id]:wallet(current)-item.price},
      orders:[{id,title:item.title,price:item.price,date:storeToday()},...current.orders],
    }))) {setSelected('');setMessage(`${item.title} redeemed.`);}
  };
  return <Sheet title="Moolah shop" subtitle="Make Prized feel like yours.">
    <Badge accent>{balance} Moolah available</Badge>
    {message&&<Message text={message}/>}
    <Section title="Profile and appearance">
      {products.map((item)=>{
        const owned=data.enabled.includes(item.id),confirm=selected===item.id;
        return <Card key={item.id} style={{padding:13,gap:8}}>
          <Row label={item.title} detail={item.detail} icon={item.id==='playlist'?'star':'bag'} trailing={<Badge>{owned?'Owned':`${item.price} Moolah`}</Badge>}/>
          {!owned&&<Button label={confirm?'Confirm redemption':`Redeem ${item.title}`} disabled={balance<item.price} secondary={!confirm}
            onPress={()=>confirm?purchase(item):setSelected(item.id)}/>}
          {confirm&&<Button label="Cancel" secondary onPress={()=>setSelected('')}/>}
          {owned&&item.id==='font'&&<Choices>{(['System','Editorial'] as const).map((font)=><Choice key={font} label={font}
            selected={data.profile.font===font} onPress={()=>update((current)=>({...current,profile:{...current.profile,font}}))}/>)}</Choices>}
          {owned&&(item.id==='rose'||item.id==='night')&&<Choices>{(['Waterfront',item.id==='rose'?'Rosé':'Midnight'] as const).map((theme)=><Choice key={theme}
            label={theme} selected={data.profile.theme===theme} onPress={()=>update((current)=>({...current,profile:{...current.profile,theme}}))}/>)}</Choices>}
          {owned&&item.id==='playlist'&&<Button label="Open playlist" secondary onPress={()=>open('playlist')}/>}
        </Card>;
      })}
    </Section>
    <Card><Row label="View my receipts" icon="document" onPress={()=>open('receipts')}/></Card>
    <StatusNote text="Demo Moolah and profile unlocks are saved on this device."/>
  </Sheet>;
}
