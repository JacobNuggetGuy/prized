import { isDate, overlap, type Shift } from './model';
import { readTime } from '../v2/assignments';
import { offsetDate, startOfWeek, type Area } from '../v2/data';

export type ImportRow = { name: string; date: string; area: Area; start: number; end: number };
export type ImportReview = { rows: ImportRow[]; source: string };
const requiredHeader = ['name', 'date', 'department', 'start', 'end'];

function table(csv: string) {
  const rows: string[][] = [];
  let row: string[] = [], field = '', quoted = false;
  for (let cursor = 0; cursor < csv.length; cursor++) {
    const char = csv[cursor];
    if (char === '"') {
      if (quoted && csv[cursor + 1] === '"') { field += '"'; cursor++; }
      else if (quoted || field === '') quoted = !quoted;
      else throw new Error('Check the quote marks in the CSV.');
    } else if (!quoted && (char === ',' || char === '\n' || char === '\r')) {
      row.push(field.trim()); field = '';
      if (char !== ',') {
        if (row.some(Boolean)) rows.push(row);
        row = [];
        if (char === '\r' && csv[cursor + 1] === '\n') cursor++;
      }
    } else field += char;
  }
  if (quoted) throw new Error('An opening quote was not closed.');
  if (row.length || field) rows.push([...row, field.trim()]);
  return rows;
}

function importTime(value: string) {
  if (/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    const [hour, minute] = value.split(':').map(Number);
    return hour * 60 + minute;
  }
  return /[ap]\.?m\.?$/i.test(value) ? readTime(value, 720) : null;
}

export function readRosterCsv(csv: string): ImportRow[] {
  const [header, ...rows] = table(csv.replace(/^\uFEFF/, ''));
  if (!header || header.length !== requiredHeader.length ||
      header.some((column, index) => column.toLowerCase() !== requiredHeader[index])) {
    throw new Error('Use the columns name, date, department, start, end.');
  }
  if (!rows.length || rows.length > 750) throw new Error('Choose a CSV with 1 to 750 roster rows.');
  return rows.map(([name, date, dept, starts, ends, ...extras], index) => {
    const area = dept?.toUpperCase() === 'LEADERSHIP' ? 'Leadership' : dept?.toUpperCase();
    const start = importTime(starts ?? ''), end = importTime(ends ?? '');
    if (!name || name.length > 100 || !isDate(date) || (area !== 'FOH' && area !== 'BOH' && area !== 'Leadership') ||
        start === null || end === null || end <= start || extras.length) {
      throw new Error(`Check row ${index + 2}. Use YYYY-MM-DD, FOH or BOH or Leadership, and a same-day time range like 14:00 to 19:45.`);
    }
    return { name, date, area, start, end };
  });
}

export function sampleRows(date: string, week: boolean): ImportRow[] {
  return Array.from({ length: week ? 6 : 1 }, (_, index) => {
    const day = week ? offsetDate(startOfWeek(date), index) : date;
    return [
      { name: 'Noah', date: day, area: 'FOH', start: 840, end: 1185 },
      { name: 'Front Counter Teammate', date: day, area: 'FOH', start: 840, end: 1260 },
      { name: 'Mallory', date: day, area: 'BOH', start: 660, end: 1200 },
    ] satisfies ImportRow[];
  }).flat();
}

export function resolveRoster(rows: ImportRow[], mapping: Record<string, string>): { error: string } | { byDate: Record<string, Shift[]> } {
  const byDate: Record<string, Shift[]> = {};
  for (const { name, date, area, start, end } of rows) {
    const person = Object.hasOwn(mapping, name) ? mapping[name] : undefined;
    if (!person) return { error: `Match ${name} to a teammate first.` };
    const shifts = byDate[date] ?? [];
    const shift = { person, area, start, end };
    if (shifts.some((other) => other.person === person && overlap(other, shift))) {
      return { error: 'Two imported shifts overlap for the same teammate and day. Update the file or choose a different match.' };
    }
    byDate[date] = [...shifts, shift];
  }
  return { byDate };
}
