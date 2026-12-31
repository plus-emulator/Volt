import { canNameEvent, type EventTexts } from '@volt/world';
import { createSignal } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './event-editor.module.css';
import { EventTextFields } from './event-text-fields.tsx';

interface EventEditorProps {
  readonly texts: EventTexts;
  readonly onSave: (texts: EventTexts) => void;
  readonly onClose: () => void;
}

const EDITOR_RULES: WindowRules = { size: [241, 191], place: 'center' };

export const EventEditor = (props: EventEditorProps) => {
  loadPanelArt('room-settings');
  const readText = useWindowTexts();
  const [draft, setDraft] = createSignal<EventTexts>(() => props.texts);
  const [hasNameError, setHasNameError] = createSignal(false);
  const save = (): void => {
    const { name, text } = draft();
    setHasNameError(!canNameEvent(name));
    if (name === props.texts.name && text === props.texts.text) return;
    if (canNameEvent(name)) props.onSave({ name, text });
  };
  return (
    <Panel title={readText('navigator.eventsettings.editcaption')} rules={EDITOR_RULES} onClose={props.onClose}>
      <div class={styles['editor']}>
        <EventTextFields
          nameTitle={readText('navigator.eventsettings.name')}
          textTitle={readText('navigator.eventsettings.desc')}
          nameError={hasNameError() ? readText('navigator.eventsettings.nameerr') : undefined}
          texts={draft()}
          onChange={(change) => setDraft((current) => ({ ...current, ...change }))}
          onLeave={save}
        />
      </div>
    </Panel>
  );
};
