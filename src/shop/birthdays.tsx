import { useState } from 'react';
import { Switch, View } from 'react-native';
import { DateTimeField } from '../date-time-field';
import { isDate } from '../schedule/model';
import { Button, Card, Copy, Divider, Row, Section, TextButton, usePalette } from '../ui';
import { Avatar, Message } from '../v2/components';
import { storeToday } from '../v2/data';
import { useFeature } from '../v2/navigation';
import { roster, useV2 } from '../v2/state';

const messages = [
  (name: string) => `Happy birthday, ${name}! Hope your day is as sweet as a hand-spun shake.`,
  (name: string) => `Happy birthday, ${name}! Here’s to good laughs and a great year ahead.`,
  (name: string) => `It’s your day, ${name}! The Waterfront crew is cheering for you.`,
  (name: string) => `Happy birthday, ${name}! We’re lucky to have you on the team.`,
];

export function BirthdayHighlights({ today }: { today: string }) {
  const p = usePalette();
  const { data } = useV2();
  const open = useFeature();
  const year = Number(today.slice(0, 4));
  return roster(data).map((person) => {
    const profile = data.publicProfiles[person.id];
    const birthday = profile?.birthday;
    if (!profile?.showBirthday || !birthday || !isDate(birthday) || birthday > today) return null;
    const anniversary = today.slice(0, 4) + birthday.slice(4);
    const observed = isDate(anniversary) ? anniversary : `${year}-02-28`;
    if (today !== observed) return null;
    const seed = [...person.id].reduce((sum, char) => sum + char.charCodeAt(0), year);
    const message = messages[seed % messages.length](person.first);
    const age = year - Number(birthday.slice(0, 4));
    return <Card key={person.id} style={{ backgroundColor: p.rose }}>
      <Row label={`It’s ${person.first}’s birthday!`} detail={profile.showAge ? `Turning ${age} today. ${message}` : message}
        trailing={<Avatar person={person} size={41}/>}
        onPress={() => open(person.id === data.person.id ? 'person' : 'compose',
          person.id === data.person.id ? { id: person.id } : { kind: 'Shout-out', recipient: person.id, message })}/>
    </Card>;
  });
}

export function BirthdaySettings() {
  const { data, update } = useV2();
  const p = usePalette();
  const profile = data.publicProfiles[data.person.id];
  const [birthday, setBirthday] = useState(profile?.birthday ?? '');
  const [showBirthday, setShowBirthday] = useState(!!profile?.showBirthday);
  const [showAge, setShowAge] = useState(!!profile?.showAge);
  const [message, setMessage] = useState('');
  const today = storeToday();

  function save(clear = false) {
    const date = clear ? '' : birthday;
    if (date && (!isDate(date) || date >= today || Number(today.slice(0, 4)) - Number(date.slice(0, 4)) > 120)) {
      setMessage('Enter a valid birthday in the past.');
      return;
    }
    if (!clear && showBirthday && !date) {
      setMessage('Choose a birthday to show a birthday shout-out.');
      return;
    }
    update((current) => ({ ...current, publicProfiles: { ...current.publicProfiles, [current.person.id]: {
      ...current.publicProfiles[current.person.id], birthday: date || undefined,
      showBirthday: !!date && showBirthday, showAge: !!date && showBirthday && showAge,
    } } }));
    if (clear) {
      setBirthday('');
      setShowBirthday(false);
      setShowAge(false);
    }
    setMessage(clear ? 'Birthday removed.' : 'Birthday preferences saved.');
  }

  return <Section title="Birthday shout-outs">
    <Copy kind="meta" color={p.muted}>Optional. Only the birthday shout-out appears on Today. Choose separately whether it includes the age you’re turning.</Copy>
    <DateTimeField mode="date" label="Your birthday" value={birthday} placeholder="2000-01-01" maximumDate={today} onChange={setBirthday}/>
    <Card>
      <Row label="Show a birthday shout-out" trailing={<Switch accessibilityLabel="Show a birthday shout-out" value={showBirthday}
        onValueChange={setShowBirthday}/>}/>
      {showBirthday && <><Divider/><Row label="Include my age" trailing={<Switch accessibilityLabel="Include my age" value={showAge}
        onValueChange={setShowAge}/>}/></>}
    </Card>
    <View style={{gap:2}}>
      <Button label="Save birthday preferences" secondary onPress={() => save()}/>
      {profile?.birthday && <TextButton label="Remove my birthday" onPress={() => save(true)}/>}
    </View>
    {message && <Message text={message}/>}
  </Section>;
}
