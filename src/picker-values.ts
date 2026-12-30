import { isDate } from './schedule/model';
import { readTime } from './v2/assignments';
import { dayLabel, storeToday, timeLabel } from './v2/data';

export type DateTimeFieldProps = {
  label: string;
  mode?: 'date' | 'time';
  value: string;
  onChange: (text: string) => void;
  placeholder?: string;
  note?: string;
  minimumDate?: string;
  maximumDate?: string;
};

export function dateForPicker(day: string) {
  const [year, month, date] = (isDate(day) ? day : storeToday()).split('-').map(Number);
  return new Date(year, month - 1, date, 12);
}

export function getPickerDate(value: string, mode: 'date' | 'time', placeholder?: string) {
  if (mode === 'date') return dateForPicker(isDate(value) ? value : placeholder ?? storeToday());
  const minute = readTime(value, 840) ?? readTime(placeholder ?? '', 840) ?? 840;
  return new Date(2020, 0, 15, Math.floor(minute / 60), minute % 60);
}

export function pickerValue(date: Date, mode: 'date' | 'time') {
  if (mode === 'time') return timeLabel(date.getHours() * 60 + date.getMinutes());
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function pickerLabel(value: string, mode: 'date' | 'time') {
  if (mode === 'date' && isDate(value)) return dayLabel(value, { month: 'short', day: 'numeric', year: 'numeric' });
  return value || (mode === 'date' ? 'Choose a date' : 'Choose a time');
}
