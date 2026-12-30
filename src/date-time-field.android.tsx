import { View } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Card, Copy, Row, space, usePalette } from './ui';
import { dateForPicker, getPickerDate, pickerLabel, pickerValue, type DateTimeFieldProps } from './picker-values';

export function DateTimeField({ label, mode = 'time', value, onChange, placeholder, minimumDate, maximumDate, note }: DateTimeFieldProps) {
  const p = usePalette();
  return <View style={{ gap: space.xs }}>
    <Card><Row label={label} detail={pickerLabel(value, mode)} icon={mode === 'date' ? 'schedule' : 'clock'} tabular
      onPress={() => DateTimePickerAndroid.open({
        mode, value: getPickerDate(value, mode, placeholder),
        minimumDate: minimumDate && mode === 'date' ? dateForPicker(minimumDate) : undefined,
          maximumDate: maximumDate && mode === 'date' ? dateForPicker(maximumDate) : undefined,
        onChange: (event, next) => { if (event.type === 'set' && next) onChange(pickerValue(next, mode)); },
      })}/></Card>
    {note && <Copy kind="meta" color={p.muted}>{note}</Copy>}
  </View>;
}
