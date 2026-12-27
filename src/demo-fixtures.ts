export const demoPin = '246810';

export const shifts = [
  { day: 'Tue', date: '19', fullDate: 'Tuesday, May 19', time: '4:15–9:00 PM', area: 'Front of House', position: 'Front counter' },
  { day: 'Wed', date: '20', fullDate: 'Wednesday, May 20', time: '5:00–9:30 PM', area: 'Front of House', position: '' },
  { day: 'Thu', date: '21', fullDate: 'Thursday, May 21', time: '', area: '', position: '' },
  { day: 'Fri', date: '22', fullDate: 'Friday, May 22', time: '2:00–8:00 PM', area: 'Front of House', position: '' },
  { day: 'Sat', date: '23', fullDate: 'Saturday, May 23', time: '11:00 AM–5:00 PM', area: 'Front of House', position: '' },
] as const;

export const groups = ['Front of House', 'Back of House'] as const;
export const phases = ['Opening', 'Mid shift', 'Closing'] as const;
export type Group = typeof groups[number];
export type Phase = typeof phases[number];

export const checklists: Record<Group, Record<Phase, readonly string[]>> = {
  'Front of House': {
    Opening: ['Set up the front counter', 'Stock the napkin and sauce stations', 'Check the dining room'],
    'Mid shift': ['Refill sauces and napkins', 'Reset the beverage station', 'Wipe tables in the dining room', 'Check trash and floors'],
    Closing: ['Wipe the front counter', 'Clean the beverage station', 'Reset the dining room'],
  },
  'Back of House': {
    Opening: ['Set up prep stations', 'Stock clean utensils', 'Review the prep list'],
    'Mid shift': ['Refill prep supplies', 'Wipe prep surfaces', 'Check the handoff list'],
    Closing: ['Sanitize the prep stations', 'Return supplies to storage', 'Complete the closing handoff'],
  },
};

export const taskKey = (group: Group, phase: Phase, task: string) => [group, phase, task].join(':');
export const initialTasks = { [taskKey('Front of House', 'Mid shift', checklists['Front of House']['Mid shift'][0])]: true };

export const bounties = [
  { title: 'Reset the lobby supply cart', note: 'Restock napkins, straws, and takeout bags.', value: 10 },
  { title: 'Detail the beverage station', note: 'Wipe the counter and clean the drip trays.', value: 15 },
];

export const rewards = [
  { title: 'First Class Prize Tag', note: 'A tag for your Prized profile', value: 20 },
  { title: 'Golden Spatula Prize Tag', note: 'A tag for your Prized profile', value: 40 },
];

export const posts = [
  { id: 'notice', author: 'Waterfront Leadership', initials: 'WL', type: 'Announcement', time: 'Today', title: 'Friday team huddle', body: 'We’ll meet by the front counter at 2:00 PM to go over the weekend handoff.' },
  { id: 'shout', author: 'Maya R.', initials: 'MR', type: 'Shout-out', time: 'Yesterday', title: 'A shout-out for Avery', body: 'Thanks for jumping in to help close the dining room when we got busy.' },
  { id: 'bounty', author: 'Jordan L.', initials: 'JL', type: 'Bounty completed', time: 'Yesterday', title: 'Beverage station reset', body: 'The counter and drip trays are ready for the next shift.' },
];

export const coworkers = [
  { name: 'Maya R.', role: 'Front of House', initials: 'MR' },
  { name: 'Jordan L.', role: 'Back of House', initials: 'JL' },
  { name: 'Sam T.', role: 'Shift leader', initials: 'ST' },
  { name: 'Casey D.', role: 'Trainer', initials: 'CD' },
];

export type FormKind = 'time-off' | 'availability' | 'meeting' | 'call-off' | 'shout-out' | 'post' | 'swap';

export const forms: Record<FormKind, { title: string; label: string; hint: string; action: string; success: string }> = {
  'time-off': { title: 'Request time off', label: 'Dates and details', hint: 'Example: Friday, May 29', action: 'Submit request', success: 'Time off request added' },
  availability: { title: 'Change availability', label: 'New availability', hint: 'Example: Mondays after 4 PM', action: 'Submit request', success: 'Availability request added' },
  meeting: { title: 'Meet with a leader', label: 'Preferred time', hint: 'Example: Thursday after 3 PM', action: 'Request a meeting', success: 'Meeting request added' },
  'call-off': { title: 'Running late or calling off?', label: 'Message to leadership', hint: 'Share when you expect to arrive or that you can’t make the shift.', action: 'Add demo message', success: 'Message added to the demo' },
  'shout-out': { title: 'Give a shout-out', label: 'Who are you recognizing and why?', hint: 'Example: Maya for helping with the closing checklist.', action: 'Post shout-out', success: 'Shout-out added to Team' },
  post: { title: 'New team post', label: 'Message', hint: 'What would you like the team to know?', action: 'Post to Team', success: 'Post added to Team' },
  swap: { title: 'Request a shift swap', label: 'Shift and details', hint: 'Example: Friday, May 22 at 2 PM', action: 'Submit request', success: 'Shift swap request added' },
};

export const demoCatalog = {
  shifts,
  checklists,
  bounties,
  rewards,
  posts,
  coworkers,
  initialTasks,
  openingBalance: 35,
  profile: {
    name: 'Avery',
    initials: 'AV',
    avatarInitial: 'A',
    department: 'Front of House',
    favoriteStation: 'Front counter',
    interests: 'Cooking and photography',
    streakBadge: 'Bronze',
    bestStreak: 12,
  },
  trainingItem: {
    title: 'Guest handoff refresher',
    instructions: 'Confirm the guest’s name before handing off the order. Check that their drinks are included, then thank them before they leave.',
  },
  taskKeys: groups.flatMap((group) => phases.flatMap((phase) =>
    checklists[group][phase].map((task) => taskKey(group, phase, task)),
  )),
};

export type DemoCatalog = typeof demoCatalog;
