import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { forms, type FormKind, useDemo } from '../../src/demo';
import { Badge, Button, Copy, IconButton, Screen, Title, usePalette } from '../../src/ui';

export default function Request() {
  const router = useRouter();
  const { kind } = useLocalSearchParams<{ kind?: string }>();
  const { submit } = useDemo();
  const palette = usePalette();
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState(false);
  const formKind = typeof kind === 'string' && Object.hasOwn(forms, kind) ? kind as FormKind : null;
  const form = formKind ? forms[formKind] : null;

  function close() {
    if (router.canGoBack()) router.back();
    else router.replace('/today');
  }

  function send() {
    if (!formKind || !draft.trim() || sent) return;
    submit(formKind, draft.trim());
    setSent(true);
  }

  return (
    <Screen sheet>
      <Title title={form?.title ?? 'Request'} action={<IconButton label="Close request" icon="close" onPress={close} />} />
      {sent ? (
        <>
          <Badge accent>Added to demo</Badge>
          <Copy kind="heading" heading>{form?.success}</Copy>
          <Copy color={palette.muted}>This entry is saved for this walkthrough.</Copy>
          <Button label="Done" onPress={close} />
        </>
      ) : form ? (
        <>
          <Badge>Demo entry</Badge>
          <View style={{ gap: 8 }}>
            <Copy kind="label">{form.label}</Copy>
            <TextInput accessibilityLabel={form.label} value={draft} onChangeText={setDraft}
              placeholder={form.hint} placeholderTextColor={palette.muted} multiline maxLength={320}
              style={{ borderWidth: 1, borderColor: palette.border, borderRadius: 17, minHeight: 125, padding: 14,
                color: palette.text, backgroundColor: palette.card, fontSize: 16, textAlignVertical: 'top' }} />
          </View>
          <Button label={form.action} disabled={!draft.trim()} icon="arrow" onPress={send} />
        </>
      ) : (
        <Copy color={palette.muted}>Choose a request from Schedule or Today.</Copy>
      )}
    </Screen>
  );
}
