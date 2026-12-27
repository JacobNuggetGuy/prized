import { blockLabel, timeLabel, type ScheduleBlock } from './data';

type TimeRange = Pick<ScheduleBlock, 'start' | 'end'>;

export function shiftRanges(blocks: ScheduleBlock[]): TimeRange[] {
  const ranges: TimeRange[] = [];
  for (const { start, end } of [...blocks].sort((left, right) => left.start - right.start)) {
    const previous = ranges.at(-1);
    if (previous && start <= previous.end) previous.end = Math.max(previous.end, end);
    else ranges.push({ start, end });
  }
  return ranges;
}

export function readTime(input: string, reference: number): number | null {
  const match = /^(\d{1,2})(?::?(\d{2}))?\s*([ap]\.?m\.?)?$/i.exec(input.trim());
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2] ?? 0);
  const period = match[3]?.[0].toLowerCase();
  if (hour > 23 || minute > 59 || (period && (hour < 1 || hour > 12))) return null;
  if (period) return (hour % 12 + (period === 'p' ? 12 : 0)) * 60 + minute;
  if (hour === 0 || hour > 12) return hour * 60 + minute;
  const morning = (hour % 12) * 60 + minute;
  const afternoon = morning + 720;
  return Math.abs(reference - morning) < Math.abs(reference - afternoon) ? morning : afternoon;
}

export function rangeAt(ranges: TimeRange[], start: number) {
  return ranges.find((range) => start >= range.start && start < range.end);
}

export function assignmentError(ranges: TimeRange[], start: number | null, end: number | null) {
  if (start === null || end === null) return 'Enter a start and end time, such as 2:00 PM or 14:00.';
  const range = rangeAt(ranges, start);
  if (!range) return `Start time must be within their scheduled shift (${ranges.map((item) => blockLabel(item.start, item.end)).join(', ')}).`;
  if (end <= start) return 'End time must be after the start time.';
  if (end > range.end) return `This shift ends at ${timeLabel(range.end)}. Choose an end time at or before then.`;
  return '';
}

export function replaceAssignment(blocks: ScheduleBlock[], next: ScheduleBlock, makeId: () => string) {
  const changes: Record<string, ScheduleBlock | null> = { [next.id]: next };
  for (const block of blocks) {
    if (block.start >= next.end || block.end <= next.start) continue;
    changes[block.id] = null;
    if (block.start < next.start) changes[block.id] = { ...block, end: next.start };
    if (block.end > next.end) {
      const id = block.start < next.start ? makeId() : block.id;
      changes[id] = { ...block, id, start: next.end };
    }
  }
  return changes;
}
