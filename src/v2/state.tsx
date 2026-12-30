import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useDemo } from '../demo';
import { sampleMeetingSlots, type MeetingSlot } from '../requests/model';
import type { PublicProfile } from '../shop/model';
import { canonicalPosition, canEditPositions, seededShifts, type Revision, type ScheduleDay } from '../schedule/model';
import {
  demoBounties, offsetDate, startOfWeek, storeToday, team, weekBlocks, type Area, type Bounty, type CalendarEvent,
  type FeedItem, type Infraction, type Person, type Receipt, type ScheduleBlock, type TrainingEntry, type WorkRequest,
} from './data';

export type Track = { id: string; title: string; artist: string; url: string };
export type ProfileData = { photo?: string; passions: string[]; position: string; menu: string; sauce: string; tracks: Track[]; font: 'System' | 'Editorial'; theme: 'Waterfront' | 'Rosé' | 'Midnight' };
export type Mode = 'employee' | 'manager' | 'shift-lead';
const storageKey = 'prized.walkthrough.v2.1';
const openingBalance = 65;
const blankProfile: ProfileData = { passions: [], position: '', menu: '', sauce: '', tracks: [], font: 'System', theme: 'Waterfront' };

function samplePublicProfiles(): Record<string, PublicProfile> {
  const today = storeToday();
  const year = Number(today.slice(0, 4)) - 22;
  const day = today.endsWith('-02-29') ? '-02-28' : today.slice(4);
  return { noah: { tag: 'baggin', wallpaper: 'ocean', font: 'mono', birthday: year + day, showBirthday: true, showAge: true } };
}

function starter() {
  const today = storeToday();
  return {
    mode: null as Mode | null,
    toured: false,
    person: team[4],
    leaderRequested: false,
    profile: { ...blankProfile, passions: ['Photography','Cooking'], position: 'Register', menu: 'Chick-fil-A® Chicken Sandwich', sauce: 'Garden Herb Ranch Sauce' },
    balances: Object.fromEntries(team.map((member) => [member.id, openingBalance])) as Record<string, number>,
    orders: [] as Receipt[],
    enabled: [] as string[],
    checkIns: [offsetDate(today,-1),offsetDate(today,-2)] as string[],
    likes: [] as string[],
    feed: [
      { id:'notice', author:'jessica', type:'Announcement', title:'Friday team huddle', body:'Meet near Register before the afternoon handoff. We’ll cover weekend stations and training.', time:'Today' },
      { id:'thank', author:'mallory', type:'Shout-out', title:'A great handoff', body:'Thanks for sticking around to help the next team get set up.', recipient:'jacob', amount:25, time:'Yesterday' },
      { id:'complete', author:'noah', type:'Bounty', title:'Beverage station reset', body:'The counter and drip trays are ready for the next shift.', bounty:'drinks', time:'Yesterday' },
    ] as FeedItem[],
    bounties: demoBounties as Bounty[],
    requests: [
      { id:'request-noah', person:'noah', kind:'Running late or calling off', detail:'Sample: I expect to be about 15 minutes late.', status:'Pending' },
      { id:'request-training', person:'noah', kind:'Request time off', detail:'Sample: Requesting next Thursday afternoon off.', status:'Pending' },
    ] as WorkRequest[],
    training: [
      { id:'jacob-training', person:'jacob', title:'Guest handoff refresher', status:'In training' },
      { id:'noah-training', person:'noah', title:'Coach a new team member', status:'Completed', rating:4 },
    ] as TrainingEntry[],
    infractions: [] as Infraction[],
    assignments: {} as Record<string,ScheduleBlock | null>,
    scheduleDays: {} as Record<string, ScheduleDay>,
    stationRatings: {} as Record<string, number>,
    meetingSlots: sampleMeetingSlots() as MeetingSlot[],
    publicProfiles: samplePublicProfiles(),
    extraPeople: {} as Record<string, Person>,
    events: [
      { id:'promotion', date:today, kind:'Promotion', title:'Seasonal menu spotlight', detail:'Show the seasonal drinks at the counter.' },
      { id:'spirit', date:offsetDate(today,2), kind:'Spirit night', title:'Neighborhood Spirit Night', detail:'Sample fundraiser from 5–7 PM.' },
      { id:'employee', date:offsetDate(today,5), kind:'Employee event', title:'Team huddle', detail:'Meet near Register at 2 PM.' },
    ] as CalendarEvent[],
  };
}
export type V2State = ReturnType<typeof starter>;
type V2Context = {
  data: V2State; ready: boolean; storageError: string | null;
  update: (derive:(previous:V2State)=>V2State)=>boolean;
  whenSaved: () => Promise<boolean>;
  start: (mode:Mode,person?:Person,requestLeader?:boolean)=>Promise<boolean>;
  switchRole: ()=>void; reset: ()=>Promise<boolean>;
};
const Context = createContext<V2Context | null>(null);

export function V2Provider({ children }: { children: ReactNode }) {
  const demo = useDemo();
  const [data,setData] = useState(starter);
  const [ready,setReady] = useState(false);
  const [storageError,setStorageError] = useState<string | null>(null);
  const current = useRef(data);
  const writes = useRef(Promise.resolve(true));

  useEffect(() => {
    let live = true;
    void AsyncStorage.getItem(storageKey).then((value) => {
      if (!live || !value) return;
      const saved = JSON.parse(value) as V2State;
      current.current = { ...saved, profile: { ...saved.profile, position: canonicalPosition(saved.profile.position) },
        scheduleDays: saved.scheduleDays ?? {}, stationRatings: saved.stationRatings ?? {},
        meetingSlots: saved.meetingSlots ?? sampleMeetingSlots(), extraPeople: saved.extraPeople ?? {},
        publicProfiles: saved.publicProfiles ?? {
          ...samplePublicProfiles(), [saved.person.id]: {
            photo: saved.profile.photo, font: saved.profile.font === 'Editorial' ? 'font' : undefined,
            wallpaper: saved.profile.theme === 'Rosé' ? 'rose' : saved.profile.theme === 'Midnight' ? 'night' : undefined,
            tag: saved.enabled.includes('tag') ? 'tag' : undefined,
          },
        } };
      setData(current.current);
    }).catch(() => { if (live) setStorageError('The saved walkthrough could not be opened.'); })
      .finally(() => { if (live) setReady(true); });
    return () => { live = false; };
  }, []);

  function update(derive: (previous:V2State)=>V2State) {
    const next = derive(current.current);
    if (next === current.current) return false;
    current.current = next;
    setData(next);
    const body = JSON.stringify(next);
    writes.current = writes.current.then(() => AsyncStorage.setItem(storageKey,body))
      .then(() => { setStorageError(null); return true; }, () => {
        setStorageError('This change could not be saved on this device.'); return false;
      });
    return true;
  }

  async function start(mode:Mode, person?:Person, requestLeader = false) {
    if (!await demo.signIn()) return false;
    update((previous) => ({
      ...previous, mode, toured: true, person: person ?? previous.person,
      ...(person ? { leaderRequested: requestLeader, profile: { ...blankProfile, photo:person.photo },
        extraPeople: { ...previous.extraPeople, [person.id]: person }, enabled: [], orders: [],
        balances: { ...previous.balances,[person.id]:openingBalance } } : {}),
      checkIns: [...new Set([...previous.checkIns,storeToday()])],
    }));
    return true;
  }

  async function reset() {
    if (!await demo.restart()) return false;
    update(starter);
    await writes.current;
    return true;
  }

  return <Context.Provider value={{ data,ready,storageError,update,start,reset,whenSaved: () => writes.current,
    switchRole: () => update((previous) => ({...previous,mode:null})) }}>{children}</Context.Provider>;
}

export function useV2() {
  const value = useContext(Context);
  if (!value) throw new Error('Prized walkthrough state is missing.');
  return value;
}

export function roster(data: V2State) {
  const people = Object.fromEntries(team.map((person) => [person.id, person]));
  return Object.values({ ...people, ...data.extraPeople, [data.person.id]: data.person }).map((person) => ({ ...person,
    photo: (person.id === data.person.id ? data.profile.photo : data.publicProfiles[person.id]?.photo) ?? person.photo,
  }));
}
export const wallet = (data: V2State) => data.balances[data.person.id] ?? openingBalance;
export const makeId = () => randomUUID();

export function streaks(dates: string[], today = storeToday()) {
  const unique = new Set(dates.filter((date) => new Date(date+'T12:00Z').getUTCDay() !== 0));
  let best = 0;
  for (const date of [...unique].sort()) {
    let length = 1, previous = offsetDate(date,-1);
    while (true) {
      if (new Date(previous+'T12:00Z').getUTCDay() === 0) previous = offsetDate(previous,-1);
      if (!unique.has(previous)) break;
      length++;
      previous = offsetDate(previous,-1);
    }
    best = Math.max(best,length);
  }
  let current = 0, date = unique.has(today) ? today : offsetDate(today,-1);
  while (true) {
    if (new Date(date+'T12:00Z').getUTCDay() === 0) date = offsetDate(date,-1);
    if (!unique.has(date)) break;
    current++;
    date = offsetDate(date,-1);
  }
  return {current,best};
}

export const useV2Theme = () => useContext(Context)?.data.profile.theme ?? 'Waterfront';

export function publishedRoster(data: V2State, date: string): Revision {
  const saved = data.scheduleDays[date]?.published;
  if (saved) return saved;
  const defaults = weekBlocks(startOfWeek(date),data.person.id,data.person.area).filter((block) => block.date === date);
  const ids = new Set(defaults.map((block)=>block.id));
  const blocks = defaults.map((block)=>Object.hasOwn(data.assignments,block.id)?data.assignments[block.id]:
    block.person === 'noah' && block.start === 840 ? null : block)
    .concat(Object.entries(data.assignments).filter(([id,block])=>block?.date===date&&!ids.has(id)).map(([,block])=>block))
    .flatMap((block)=>block&&block.date===date?[block]:[])
    .map((block) => ({ ...block, position: canonicalPosition(block.position) }))
    .sort((left,right)=>left.start-right.start);
  return { shifts: seededShifts(defaults), blocks };
}

export function draftRoster(data: V2State,date: string) {
  return data.scheduleDays[date]?.draft ?? publishedRoster(data, date);
}

export function editScheduleDay(data: V2State, date: string, recipe: (day: ScheduleDay) => ScheduleDay) {
  if (!canEditPositions(data.mode)) return data;
  const previous = data.scheduleDays[date] ?? {};
  const next = recipe(previous);
  return next === previous ? data : { ...data, scheduleDays: { ...data.scheduleDays, [date]: next } };
}

export function scheduleBlocks(data: V2State, date: string) {
  return publishedRoster(data, date).blocks;
}
