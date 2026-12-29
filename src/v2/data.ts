export const leaderPin = '731604';
export const shiftLeadPin = '417206';

export const positions = {
  FOH: ['Register', 'Mobile/Drinks', 'Runner', 'Drive-Thru Bagging', 'Third-Party/Mobile/Carryout Bagging', 'Expo',
    'Drive-Thru Drinks', 'Desserts', 'Dining Room', 'Breaker/Stocker', 'Extra', 'Drive thru order taking', 'Drive-Thru Window', 'Lemonades'],
  BOH: ['Grilled/Mac', 'Nuggets/Strips', 'Secondary', 'Primary', 'Breading', 'Second Breader', 'Machines', 'Buns', 'Specials',
    'Primary Fries', 'Secondary Fries', 'Prep', 'Truck'],
  Leadership: ['Shift lead', 'Floor support'],
} as const;
export type Area = keyof typeof positions;
export const areas = ['FOH', 'BOH', 'Leadership'] as const;
export const areaNames: Record<Area, string> = { FOH: 'Front of House', BOH: 'Back of House', Leadership: 'Leadership' };

export type Person = {
  id: string; first: string; last: string; area: Area; role: 'Team member' | 'Trainer' | 'Leader';
  color: string; photo?: string;
};
export const team: Person[] = [
  { id: 'jessica', first: 'Jessica', last: '', area: 'Leadership', role: 'Leader', color: '#b52d53' },
  { id: 'mallory', first: 'Mallory', last: '', area: 'Leadership', role: 'Leader', color: '#626093' },
  { id: 'kaylnn', first: 'Kaylnn', last: '', area: 'Leadership', role: 'Leader', color: '#8d5440' },
  { id: 'noah', first: 'Noah', last: '', area: 'FOH', role: 'Trainer', color: '#26766e' },
  { id: 'jacob', first: 'Jacob', last: '', area: 'FOH', role: 'Team member', color: '#973550' },
];
export const displayName = (person: Person) => [person.first,person.last].filter(Boolean).join(' ');

export const staffing: Record<string, string> = {
  Register: 'Usually 1–2', 'Mobile/Drinks': 'Usually 1', Runner: 'Usually 1–3 · flexible',
  'Drive-Thru Bagging': 'Usually 2 · 1–2', 'Third-Party/Mobile/Carryout Bagging': 'Usually 1–2',
  Expo: 'Usually 1–2', 'Drive-Thru Drinks': 'Usually 1', Desserts: 'Usually 1–2', 'Dining Room': 'Usually 1',
  'Breaker/Stocker': 'Flexible', Extra: 'Flexible',
};

export const products = [
  { id: 'tag', title: 'Waterfront badge', detail: 'A burgundy badge on your profile', price: 20 },
  { id: 'font', title: 'Editorial type', detail: 'Serif headings for your profile', price: 25 },
  { id: 'rose', title: 'Rosé theme', detail: 'A soft rose tint for Prized', price: 30 },
  { id: 'night', title: 'Midnight theme', detail: 'A slate theme for Prized', price: 30 },
  { id: 'playlist', title: 'Extra playlist slot', detail: 'Add a second song link', price: 15 },
] as const;
export const pointsRules = [
  { id: 'late', label: 'Late arrival', points: 1 },
  { id: 'uniform', label: 'Uniform issue', points: 2 },
  { id: 'missed', label: 'Missed shift', points: 3 },
] as const;
export const badgeTiers = [
  { label: 'Bronze', days: 1 }, { label: 'Silver', days: 91 }, { label: 'Gold', days: 181 },
  { label: 'Platinum', days: 271 }, { label: 'Diamond', days: 361 },
];

export type ScheduleBlock = { id: string; person: string; date: string; area: Area; position: string; start: number; end: number; slot?: number };
export type EventKind = 'Promotion' | 'Spirit night' | 'Employee event';
export const eventKinds = ['Promotion','Spirit night','Employee event'] as const;
export type CalendarEvent = { id: string; title: string; date: string; kind: EventKind; detail: string };
export type FeedItem = {
  id: string; author: string; type: 'Announcement' | 'Post' | 'Shout-out' | 'Bounty' | 'Song';
  title: string; body: string; time: string; recipient?: string; amount?: number; bounty?: string; url?: string;
};
export type Bounty = { id: string; title: string; body: string; points: number; before?: string; after?: string; claimant?: string;
  status: 'Open' | 'Claimed' | 'Submitted' | 'Completed'; };
export type WorkRequest = { id: string; person: string; kind: string; detail: string; status: 'Pending' | 'Acknowledged' | 'Approved' | 'Declined'; };
export type TrainingEntry = { id: string; person: string; title: string; status: 'In training' | 'Completed'; rating?: number };
export type Infraction = { id: string; person: string; reason: string; date: string; points: number; waived?: string };
export type Receipt = { id: string; title: string; price: number; date: string };

const localDateFormat = new Intl.DateTimeFormat('en-CA', { timeZone:'America/New_York', year:'numeric', month:'2-digit', day:'2-digit' });
export const storeToday = () => {
  const parts = localDateFormat.formatToParts(new Date());
  return ['year','month','day'].map((type) => parts.find((part) => part.type === type)!.value).join('-');
};
export const dateObject = (date: string) => new Date(date + 'T12:00:00Z');
export const dayLabel = (date: string, options: Intl.DateTimeFormatOptions = { weekday:'long', month:'long', day:'numeric' }) =>
  dateObject(date).toLocaleDateString('en-US', {...options,timeZone:'UTC'});
export const offsetDate = (date: string, days: number) => {
  const value = dateObject(date);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0,10);
};
export const startOfWeek = (date: string) => offsetDate(date, -(dateObject(date).getUTCDay()+6)%7);
export const timeLabel = (minutes: number) => {
  const hour = Math.floor(minutes/60);
  return `${hour%12 || 12}:${String(minutes%60).padStart(2,'0')} ${hour<12 ? 'AM' : 'PM'}`;
};
export const blockLabel = (start: number,end: number) => `${timeLabel(start)}–${timeLabel(end)}`;

const areaFor = (person: string, day: number): Area =>
  person === 'mallory' || person === 'jessica' || person === 'kaylnn' ? (day % 2 ? 'Leadership' : 'BOH') : 'FOH';

export function weekBlocks(week: string, personId: string, personArea: Area): ScheduleBlock[] {
  const offset = ['jessica','mallory','kaylnn','noah', personId];
  return Array.from({length:6},(_,day) => {
    const date = offsetDate(week,day);
    return offset.flatMap((person,index) => {
      if ((day + index) % 4 === 3 && (person !== personId || date !== storeToday())) return [];
      const area = person === personId ? personArea : areaFor(person,day);
      const choices = positions[area];
      const first = person === personId && day % 2 === 0 ? 855 : 840;
      const finish = person === personId ? 1260 : person === 'noah' ? 1185 : 1200;
      return [first,960,1080,1200].filter((start) => start < finish).map((start,j) => ({
        id: `${date}-${person}-${start}`, person, date, area, position: choices[(index+j+day)%choices.length],
        start, end: Math.min(finish, Math.floor(start/120)*120+120),
      }));
    });
  }).flat();
}

export const demoBounties: Bounty[] = [
  { id:'lobby', title:'Reset the lobby supply cart', body:'Restock napkins, straws, and takeout bags.', points:10, before:'sample:before', status:'Open' },
  { id:'drinks', title:'Detail the beverage station', body:'Clean the drip trays and wipe the counter.', points:15, before:'sample:before', after:'sample:after', claimant:'noah', status:'Completed' },
  { id:'shelves', title:'Wipe the delivery shelves', body:'Clean the shelf and straighten the labels.', points:10, before:'sample:before', after:'sample:after', claimant:'noah', status:'Submitted' },
];

export const resourceLinks = [
  {title:'4 Aces',url:'https://cfawaterfront.my.canva.site/cfa-website/#page-3'},
  {title:'Appearance and Apparel Standards',url:'https://cfawaterfront.my.canva.site/cfa-website/#page-8'},
  {title:'FAQs',url:'https://docs.google.com/document/d/1gtXQMD8wZgppJPo8USQNjDwaIT7AUeOpXtpSjNe4RTg/edit'},
  {title:'Employee Documents',url:'https://docs.google.com/document/d/19t_4ozRrYmOV481Q93-8076NJNkRX2lRhbjQO3O1heA/edit'},
];
export const formNames = ['Request time off','Change availability','Meet with a leader','Request a shift swap','Wage change request','Uniform and shoes order','PTO redemption','BarkBox'] as const;
