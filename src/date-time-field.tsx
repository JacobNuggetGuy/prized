import { Field } from './v2/components';
import type { DateTimeFieldProps } from './picker-values';

export function DateTimeField({ label, mode = 'time', value, onChange, placeholder, note }: DateTimeFieldProps) {
  return <Field label={label} tabular value={value} onChangeText={onChange} note={note}
    maxLength={mode === 'date' ? 10 : 12} placeholder={placeholder ?? (mode === 'date' ? 'YYYY-MM-DD' : '2:00 PM')}/>;
}
