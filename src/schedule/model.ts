import { assignmentError, replaceAssignment, shiftRanges } from '../v2/assignments';
import { dateObject, offsetDate, positions, storeToday, type Area, type ScheduleBlock } from '../v2/data';

export type Range = { start: number; end: number };
export type Shift = Range & { person: string; area: Area };
export type Window = Range & { id: string; label: string };
export type Revision = { shifts: Shift[]; blocks: ScheduleBlock[]; source?: string };
export type ScheduleDay = { published?: Revision; publishedAt?: string; draft?: Revision; windows?: Window[] };
export type Station = { label: string; capacity: number };
export const breakStation = 'Break';
export const canEditPositions = (mode: string | null) => mode === 'manager' || mode === 'shift-lead';

export const defaultWindows: Window[] = [
  { id: 'lunch', label: 'Lunch', start: 660, end: 840 },
  { id: 'afternoon', label: 'Afternoon', start: 840, end: 960 },
  { id: 'early-dinner', label: 'Dinner', start: 960, end: 1080 },
  { id: 'late-dinner', label: 'Dinner', start: 1080, end: 1200 },
  { id: 'closing', label: 'Closing', start: 1200, end: 1320 },
];

const capacity: Record<string, number> = {
  'Drive thru order taking': 2, Expo: 2, 'Drive-Thru Bagging': 2, Register: 2, Runner: 2, 'Third-Party/Mobile/Carryout Bagging': 2,
};
const group = (label: string, names: readonly string[]) => ({
  label, stations: names.map((name) => ({ label: name, capacity: capacity[name] ?? 1 })),
});
export const stationGroups = {
  FOH: [
    group('Drive Thru', ['Drive thru order taking', 'Expo', 'Drive-Thru Window', 'Drive-Thru Drinks', 'Desserts', 'Drive-Thru Bagging']),
    group('Front Counter', ['Third-Party/Mobile/Carryout Bagging', 'Runner', 'Mobile/Drinks', 'Register']),
    group('Dining and support', ['Dining Room', 'Lemonades', 'Breaker/Stocker', 'Extra']),
  ],
  BOH: [
    group('Kitchen line', ['Grilled/Mac', 'Nuggets/Strips', 'Primary', 'Secondary', 'Buns', 'Specials']),
    group('Breading and machines', ['Breading', 'Second Breader', 'Machines', 'Primary Fries', 'Secondary Fries']),
    group('Prep and inventory', ['Prep', 'Truck']),
  ],
  Leadership: [group('Leadership', positions.Leadership)],
};

const legacyPositions: Record<string, string> = { Grill: 'Grilled/Mac', 'Fry Station': 'Primary Fries', Plating: 'Primary', 'Prep/Prep Cook': 'Prep' };
export const canonicalPosition = (label: string) => legacyPositions[label] ?? label;
export const overlap = (a: Range, b: Range) => a.start < b.end && b.start < a.end;
export const intersection = (a: Range, b: Range): Range => ({ start: Math.max(a.start, b.start), end: Math.min(a.end, b.end) });

export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = dateObject(value);
  return Number.isFinite(day.getTime()) && day.toISOString().slice(0, 10) === value;
}

export function selectedDate(value: unknown) {
  if (isDate(value)) return value;
  const today = storeToday();
  return dateObject(today).getUTCDay() === 0 ? offsetDate(today, 1) : today;
}

export function seededShifts(blocks: ScheduleBlock[]): Shift[] {
  const byPerson = new Map<string, ScheduleBlock[]>();
  for (const block of blocks) {
    if (!byPerson.has(block.person)) byPerson.set(block.person, []);
    byPerson.get(block.person)!.push(block);
  }
  return [...byPerson.entries()].flatMap(([person, entries]) =>
    shiftRanges(entries).map((range) => ({ ...range, person, area: entries[0].area })));
}

export function getLanes(blocks: ScheduleBlock[], area: Area, station: Station): ScheduleBlock[][] {
  const lanes = Array.from({ length: station.capacity }, () => [] as ScheduleBlock[]);
  const matches = blocks.filter((b) => b.area === area && b.position === station.label)
    .sort((a, b) => Number(b.slot !== undefined) - Number(a.slot !== undefined) || a.start - b.start || a.id.localeCompare(b.id));
  for (const block of matches) {
    const requested = block.slot;
    const fits = (lane: ScheduleBlock[]) => lane.every((other) => !overlap(other, block));
    const index = requested !== undefined && lanes[requested] && fits(lanes[requested]) ? requested : lanes.findIndex(fits);
    if (index < 0) lanes.push([{ ...block, slot: lanes.length }]);
    else lanes[index].push({ ...block, slot: index });
  }
  return lanes;
}

export function vacantIntervals(blocks: Range[], span: Range): Range[] {
  let start = span.start;
  const gaps: Range[] = [];
  for (const block of [...blocks].sort((a,b) => a.start - b.start)) {
    if (!overlap(span, block)) continue;
    if (block.start > start) gaps.push({ start, end: block.start });
    start = Math.max(start, block.end);
  }
  if (start < span.end) gaps.push({ start, end: span.end });
  return gaps;
}

function trimmed(block: ScheduleBlock, span: Range, id: () => string): ScheduleBlock[] {
  if (!overlap(block, span)) return [block];
  const kept: ScheduleBlock[] = [];
  if (block.start < span.start) kept.push({ ...block, end: span.start });
  if (block.end > span.end) kept.push({ ...block, id: kept.length ? id() : block.id, start: span.end });
  return kept;
}

export function removePlacement(revision: Revision, placement: string, span: Range, id: () => string): Revision {
  return { ...revision, blocks: revision.blocks.flatMap((b) => b.id === placement ? trimmed(b, span, id) : [b]) };
}

export function resetWindow(revision: Revision, area: Area, span: Range, id: () => string): Revision {
  return { ...revision, blocks: revision.blocks.flatMap((b) => b.area === area && b.position !== breakStation ? trimmed(b, span, id) : [b]) };
}

export function assignPlacement(revision: Revision, window: Range, next: ScheduleBlock, previous: string | undefined, id: () => string): { error: string } | { revision: Revision } {
  const shift = revision.shifts.filter((s) => s.person === next.person);
  const error = assignmentError(shift, next.start, next.end);
  if (error) return { error };
  if (next.start < window.start || next.end > window.end) return { error: 'Choose times within the selected window.' };
  const station = stationGroups[next.area].flatMap((g) => g.stations).find((one) => one.label === next.position);
  if (!station && next.position !== breakStation) return { error: 'This station is unavailable.' };
  if (station && next.slot !== undefined) {
    const lanes = getLanes(revision.blocks, next.area, station);
    if (!lanes[next.slot] || lanes[next.slot].some((other) => other.id !== previous && other.person !== next.person && overlap(other, next))) {
      return { error: 'That spot is already filled for part of this time. Choose a shorter interval or another spot.' };
    }
  }
  const current = previous ? removePlacement(revision, previous, window, id) : revision;
  const affected = current.blocks.filter((block) => block.person === next.person);
  const replace = replaceAssignment(affected, next, id);
  const remaining = current.blocks.filter((block) => !Object.hasOwn(replace, block.id));
  return { revision: { ...current, blocks: [...remaining, ...Object.values(replace).flatMap((b) => b ? [b] : [])] } };
}
