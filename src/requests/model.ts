import { blockLabel, dayLabel, storeToday, offsetDate } from '../v2/data';
import { isDate } from '../schedule/model';

export const openMinute = 360;
export const closeMinute = 1350;
export const fridayEvening = 1020;
export const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export type Day = typeof days[number];
export type DayAvailability = { type: 'All day' | 'Set times' | 'Not available'; start: number; end: number; confirmed: boolean };
export type AvailabilityPlan = {
  effective: string; days: Record<Day, DayAvailability>; reason: string; duration: 'Indefinite' | 'Temporary'; until?: string;
};
export type MeetingSlot = {
  id: string; leader: string; date: string; start: number; end: number; bookedBy?: string;
  leaderRole?: 'manager' | 'shift-lead';
};

export const availabilityStart = () => offsetDate(storeToday(), 14);
export const availableMinutes = (day: DayAvailability) => day.type === 'Not available' ? 0 :
  day.type === 'All day' ? closeMinute - openMinute : day.end - day.start;

export function dayProblem(day: Day, value: DayAvailability) {
  if (day === 'Saturday' && value.type !== 'All day') return 'Saturday must stay open all day.';
  if (day === 'Friday' && (value.type === 'Not available' || (value.type === 'Set times' &&
      (value.start > fridayEvening || value.end !== closeMinute)))) return 'Friday must include 5:00–10:30 PM.';
  if (value.type === 'Set times' && (!Number.isInteger(value.start) || !Number.isInteger(value.end) ||
      value.start < openMinute || value.end > closeMinute || value.end <= value.start)) {
    return 'Use an increasing range between 6:00 AM and 10:30 PM.';
  }
  return '';
}

export function availabilitySummary(plan: AvailabilityPlan) {
  return [
    `Effective ${dayLabel(plan.effective)} · ${plan.duration}${plan.until ? ` through ${dayLabel(plan.until)}` : ''}`,
    ...days.map((day) => `${day}: ${plan.days[day].type === 'Not available' ? 'Not available' :
      plan.days[day].type === 'All day' ? 'All day' : blockLabel(plan.days[day].start, plan.days[day].end)}`),
    `Reason: ${plan.reason}`,
  ].join('\n');
}

const storeClock = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
export function isFutureSlot(date: string, minute: number) {
  if (!isDate(date)) return false;
  const today = storeToday();
  if (date !== today) return date > today;
  const [hour, min] = storeClock.format(new Date()).split(':').map(Number);
  return minute > hour * 60 + min;
}

export function sampleMeetingSlots(): MeetingSlot[] {
  const today = storeToday();
  const nextOpen = (plus: number) => {
    const day = offsetDate(today, plus);
    return new Date(day + 'T12:00:00Z').getUTCDay() === 0 ? offsetDate(day, 1) : day;
  };
  return [{id:'sample-jessica',leader:'jessica',date:nextOpen(1),start:900,end:920},
    {id:'sample-mallory',leader:'mallory',date:nextOpen(3),start:990,end:1010}];
}

export const guidance: Record<string, { direction: string; example: string }> = {
  'Request time off': {
    direction: 'Give the date or date range, whether it’s all day, and any shift already posted. Share only the details the team needs.',
    example: 'I’m requesting Thursday, January 14 off from 3:00 PM to close for a school event. I’m currently on the 4:00–9:00 PM shift.',
  },
  'Change availability': {
    direction: 'Confirm each day and choose when the new schedule takes effect. Include an end date if it’s temporary.',
    example: 'Starting January 18, I can work Mon–Thu from 4:00–9:00 PM because of school. Friday evening and all day Saturday stay open.',
  },
  'Meet with a leader': {
    direction: 'Pick an opening and add one sentence about what you’d like to discuss. Include two times that work if you’re requesting another time.',
    example: 'I’d like to review my training goals and get feedback on drive-through. If the listed times are full, Tuesday after 3:30 PM works.',
  },
  'Request a shift swap': {
    direction: 'Include your scheduled shift, the proposed replacement shift, and whether the teammate has agreed.',
    example: 'Can I swap my Tuesday 4:00–9:00 PM with Avery’s Thursday 3:00–8:00 PM? Avery has agreed. We’re both assigned to FOH.',
  },
  'Running late or calling off': {
    direction: 'Give today’s shift time, whether you’ll be late or absent, and your best arrival estimate if you’re running late.',
    example: 'I’m scheduled today at 4:00 PM. I’m running 15 minutes late and expect to arrive at 4:15 PM. I’ll update you if that changes.',
  },
};
