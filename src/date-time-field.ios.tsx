import { useState } from 'react';
import { View } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useDemo } from './demo';
import { useV2Theme } from './v2/state';
import { Card, Copy, Row, TextButton, space, usePalette } from './ui';
import { dateForPicker, getPickerDate, pickerLabel, pickerValue, type DateTimeFieldProps } from './picker-values';

export function DateTimeField({ label, mode = 'time', value, onChange, placeholder, minimumDate, maximumDate, note }: DateTimeFieldProps) {
  const p = usePalette();
  const { dark } = useDemo();
  const theme = useV2Theme();
  const [draft, setDraft] = useState<Date>();
  function open() {
    const start = getPickerDate(value, mode, placeholder);
    const minimum = minimumDate && mode === 'date' ? dateForPicker(minimumDate) : undefined;
    setDraft(minimum && start < minimum ? minimum : start);
  }
  return <View style={{ gap: space.xs }}>
    <Card>
      <Row label={label} detail={pickerLabel(value, mode)} icon={mode === 'date' ? 'schedule' : 'clock'} tabular
        accessibilityLabel={`${label}, ${pickerLabel(value, mode)}`} onPress={draft ? () => setDraft(undefined) : open}/>
      {draft && <View style={{ paddingHorizontal: space.sm }}>
        <DateTimePicker accessibilityLabel={label + ' picker'} value={draft} mode={mode} display="spinner"
          themeVariant={dark || theme === 'Midnight' ? 'dark' : 'light'}
          minimumDate={minimumDate && mode === 'date' ? dateForPicker(minimumDate) : undefined}
          maximumDate={maximumDate && mode === 'date' ? dateForPicker(maximumDate) : undefined}
          onChange={(_, next) => { if (next) setDraft(next); }} style={{ height: 216, width: '100%' }}/>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: space.sm }}>
          <TextButton label="Cancel" onPress={() => setDraft(undefined)}/>
          <TextButton label="Done" onPress={() => { onChange(pickerValue(draft, mode)); setDraft(undefined); }}/>
        </View>
      </View>}
    </Card>
    {note && <Copy kind="meta" color={p.muted}>{note}</Copy>}
  </View>;
}
