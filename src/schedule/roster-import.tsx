import { useState } from 'react';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { Platform, View } from 'react-native';
import { Badge, Button, Card, Copy, Divider, Row, TextButton, space, usePalette } from '../ui';
import { Message, StatusNote } from '../v2/components';
import { dayLabel, displayName } from '../v2/data';
import { editScheduleDay, roster, useV2 } from '../v2/state';
import { readRosterCsv, resolveRoster, sampleRows, type ImportReview } from './import-model';

const maxBytes = 256 * 1024;

export function RosterImport({ date, onDraft }: { date: string; onDraft: () => void }) {
  const { data, update } = useV2(), p = usePalette();
  const [review, setReview] = useState<ImportReview>();
  const [mapping, setMapping] = useState<Record<string, string>>({});
  const [mappingName, setMappingName] = useState('');
  const [confirm, setConfirm] = useState<'import' | 'delete'>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const people = roster(data);
  const names = review ? [...new Set(review.rows.map((row) => row.name))] : [];
  const dates = review ? [...new Set(review.rows.map((row) => row.date))].sort() : [];
  const unmatched = names.filter((name) => !Object.hasOwn(mapping, name));
  const day = data.scheduleDays[date];
  const source = day?.draft?.source ?? day?.published?.source;

  if (data.mode !== 'manager') return <StatusNote text="Managers manage roster imports. Shift leads can edit and publish positions from the board." icon="lock"/>;

  function initialize(next: ImportReview) {
    const known = Object.fromEntries(people.map((person) => [displayName(person).toLowerCase(), person.id]));
    setMapping(Object.fromEntries(next.rows.flatMap(({ name }) =>
      Object.hasOwn(known, name.toLowerCase()) ? [[name, known[name.toLowerCase()]]] : [])));
    setReview(next); setConfirm(undefined); setMappingName(''); setError('');
  }
  async function pick() {
    setBusy(true); setError('');
    try {
      const chosen = await DocumentPicker.getDocumentAsync({ type: ['text/csv', 'text/plain', 'text/comma-separated-values'], copyToCacheDirectory: true });
      if (chosen.canceled) return;
      const file = chosen.assets[0];
      if (!/\.csv$/i.test(file.name) || (file.size ?? 0) > maxBytes) throw new Error('Choose a CSV file smaller than 256 KB.');
      const native = Platform.OS === 'web' ? undefined : new File(file.uri);
      if ((native?.size ?? file.file?.size ?? 0) > maxBytes) throw new Error('Choose a CSV file smaller than 256 KB.');
      const raw = file.file ? await file.file.text() : await native?.text();
      if (!raw || raw.length > maxBytes) throw new Error('Prized couldn’t read this CSV. Try a smaller UTF-8 file.');
      initialize({ source: 'CSV roster', rows: readRosterCsv(raw) });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Prized couldn’t open this file.');
    } finally {
      setBusy(false);
    }
  }
  function importDraft() {
    if (!review) return;
    const result = resolveRoster(review.rows, mapping);
    if ('error' in result) { setError(result.error); setConfirm(undefined); return; }
    const changed = update((current) => {
      if (current.mode !== 'manager') return current;
      return Object.entries(result.byDate).reduce((next, [date, shifts]) => editScheduleDay(next, date, (previous) => ({
        ...previous, draft: { shifts, blocks: [], source: review.source },
      })), current);
    });
    if (changed) onDraft();
  }
  function deleteRoster() {
    const changed = update((current) => current.mode === 'manager' ? editScheduleDay(current, date, (previous) => ({
      ...previous, draft: { shifts: [], blocks: [], source: 'Roster cleared in draft' },
    })) : current);
    if (changed) onDraft();
  }
  return <View style={{ gap: space.inset }}>
    <View style={{ gap: space.xs }}>
      <Copy kind="heading" heading>Roster import</Copy>
      <Copy color={p.muted}>Preview sample shifts and match profiles before replacing a day’s draft. The published roster stays in place until you publish.</Copy>
    </View>
    {!review ? <>
      <Card>
        <Row label="Choose CSV file" detail="One day or a full week" icon="document" onPress={busy ? undefined : () => { void pick(); }}/>
        <Divider/><Row label="Preview weekly spreadsheet sample" detail="Six days of synthetic shifts" icon="schedule"
          onPress={() => initialize({ rows: sampleRows(date, true), source: 'Weekly spreadsheet sample' })}/>
        <Divider/><Row label="Preview daily PDF sample" detail={dayLabel(date)} icon="document"
          onPress={() => initialize({ rows: sampleRows(date, false), source: 'Daily PDF sample' })}/>
      </Card>
      <Copy kind="meta" color={p.muted}>CSV columns are name, date, department, start, and end. Dates use YYYY-MM-DD. Use 24-hour times like 14:00.</Copy>
      <StatusNote text="CSV files are read on this device. The PDF and spreadsheet previews use built-in samples."/>
      {source && <Copy kind="meta" color={p.muted}>{source}</Copy>}
      {!confirm ? <TextButton label="Clear this day’s roster" onPress={() => setConfirm('delete')}/> :
        <><Copy>Clear every shift and placement on {dayLabel(date)} in the draft?</Copy>
          <Button label="Confirm clear roster" onPress={deleteRoster}/>
          <TextButton label="Keep roster" onPress={() => setConfirm(undefined)}/></>}
    </> : <>
      <Badge accent>{review.source}</Badge>
      <Copy kind="label">{review.rows.length} {review.rows.length === 1 ? 'shift' : 'shifts'} · {dates.length} {dates.length === 1 ? 'day' : 'days'}</Copy>
      <Copy kind="meta" color={p.muted}>{dates.map((item) => dayLabel(item, { month: 'short', day: 'numeric' })).join(' · ')}</Copy>
      {!!unmatched.length && <StatusNote text={`${unmatched.length} ${unmatched.length === 1 ? 'name needs' : 'names need'} a profile match before this roster can be used.`} icon="alert"/>}
      <Card>{names.map((name) => {
        const match = people.find((person) => person.id === mapping[name]);
        return <View key={name}><Row label={name} detail={match ? `Matched to ${displayName(match)}` : 'Choose a profile'}
          onPress={() => setMappingName(mappingName === name ? '' : name)}/>
        {mappingName === name && people.map((person) => <Row key={person.id} label={displayName(person)}
          selected={person.id === mapping[name]} onPress={() => {
            setMapping({ ...mapping, [name]: person.id }); setMappingName(''); setError(''); setConfirm(undefined);
          }}/>)}
        <Divider/></View>;
      })}</Card>
      {confirm === 'import' ? <>
        <Copy>Replace shifts and clear positions in the draft for these {dates.length} {dates.length === 1 ? 'day' : 'days'}?</Copy>
        <Button label="Confirm draft replacement" icon="check" onPress={importDraft}/>
        <TextButton label="Back to preview" onPress={() => setConfirm(undefined)}/>
      </> : <Button label="Review replacement" disabled={!!unmatched.length} onPress={() => setConfirm('import')}/>}
      <TextButton label="Cancel import" onPress={() => { setReview(undefined); setConfirm(undefined); setError(''); }}/>
    </>}
    {busy && <Copy kind="meta">Opening document picker…</Copy>}
    {error && <Message text={error}/>}
  </View>;
}
