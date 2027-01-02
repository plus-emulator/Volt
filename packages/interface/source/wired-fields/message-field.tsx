import { BUBBLE_WIDTHS } from '@volt/world';
import { createEffect, createSignal, lazy } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { PreviewLook } from '../message-editor/message-preview.tsx';
import type { FieldText } from './field-text.ts';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { section } from './section.tsx';
import buttonStyles from './square-button.module.css';
import { longTextBox } from './text-fields.tsx';
import styles from './text-fields.module.css';

const MessageEditor = lazy(() => import('../message-editor/message-editor.tsx'), { export: 'MessageEditor' });

interface MessageLimits {
  readonly longest: number;
  readonly height: number;
  readonly part?: number;
  readonly isUsed?: (form: WiredForm) => boolean;
  readonly hint?: FieldText;
  readonly clean?: (words: string) => string;
  readonly readLook?: (form: WiredForm) => PreviewLook;
}

const NOTICE_LOOK: PreviewLook = {
  bubbleStyle: 211,
  bubbleWidth: 'wide',
  isNameHidden: true,
  volume: 'talk',
  name: '',
};

export const describeNotice = (form: WiredForm): PreviewLook => ({
  ...NOTICE_LOOK,
  bubbleStyle: form.readNumber(1),
  bubbleWidth: BUBBLE_WIDTHS[form.readNumber(2)],
});

export const describeBotSpeech =
  (secondVolume: PreviewLook['volume']) =>
  (form: WiredForm): PreviewLook => ({
    bubbleStyle: 31,
    bubbleWidth: BUBBLE_WIDTHS[form.readNumber(1)],
    isNameHidden: form.readNumber(2) === 1,
    volume: form.readNumber(0) === 1 ? secondVolume : 'talk',
    name: form.readPart(0),
  });

export const messageField = ({
  clean,
  height,
  hint,
  isUsed = () => true,
  longest,
  part = 0,
  readLook = () => NOTICE_LOOK,
}: MessageLimits): WiredField => {
  const Field = longTextBox('wiredfurni.params.message', { longest, part, height, hint, clean });
  return (props) => {
    const [isOpen, setIsOpen] = createSignal(false);
    createEffect(
      () => isUsed(props.form),
      (canStay) => {
        if (!canStay) setIsOpen(false);
      },
    );
    const openerTitle = () => props.form.text('wiredfurni.params.message_editor.open.tooltip');
    return (
      <div class={styles['message']}>
        <Field form={props.form} />
        <button
          class={buttonStyles['button']}
          type="button"
          title={openerTitle()}
          aria-label={openerTitle()}
          onClick={() => setIsOpen(true)}
        >
          <ArtIcon name="open-editor" title="⤢" />
        </button>
        <LoadedPanel when={isOpen()}>
          <MessageEditor
            words={props.form.readPart(part)}
            longest={longest}
            clean={clean}
            look={readLook(props.form)}
            placeholders={props.form.box.suggestions.placeholders}
            preferences={props.form.controls.preferences.preferences}
            wiredStyle={props.form.style}
            onChange={(words) => props.form.writePart(part, words)}
            onClose={() => setIsOpen(false)}
          />
        </LoadedPanel>
      </div>
    );
  };
};

export const messageBox = (limits: MessageLimits): WiredField =>
  section('wiredfurni.params.message', [messageField(limits)]);
