import type { ReportSubject } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './report-panel.module.css';

interface ReportFormProps {
  readonly subject: ReportSubject;
  readonly onChangeTopic: () => void;
  readonly onWrite: (text: string) => void;
}

const LONGEST_TEXT = 253;

export const ReportForm = (props: ReportFormProps) => {
  const readText = useWindowTexts();
  const [text, setText] = createSignal('');
  return (
    <>
      <h3 class={styles['heading']}>{readText('guide.help.request.emergency.heading')}</h3>
      <p>{readText('guide.help.request.emergency.desc')}</p>
      <LongTextField label="What happened?" text={text()} longestText={LONGEST_TEXT} onInput={setText} />
      <Show when={props.subject.kind === 'friend'}>
        <p>The hotel staff cannot read your conversation, so quote what your friend wrote.</p>
      </Show>
      <ButtonRow>
        <PushButton onPress={props.onChangeTopic}>{readText('generic.back')}</PushButton>
        <PushButton isMainAction isDisabled={text().trim() === ''} onPress={() => props.onWrite(text().trim())}>
          {readText('guide.help.request.emergency.submit.button')}
        </PushButton>
      </ButtonRow>
    </>
  );
};
