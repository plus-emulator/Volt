import type { ReportSubject } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { ButtonRow } from '../button-row/button-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { EvidenceField } from './evidence-field.tsx';
import styles from './report-panel.module.css';

interface ReportFormProps {
  readonly subject: ReportSubject;
  readonly topicId: number;
  readonly controls: Pick<SafetyControls, 'chatHistory' | 'commands'>;
  readonly onChangeTopic: () => void;
}

const LONGEST_TEXT = 253;

const chooseFirstEvidence = (subject: ReportSubject): ReadonlySet<number> =>
  new Set(subject.kind === 'player' && subject.speechId ? [subject.speechId] : []);

export const ReportForm = (props: ReportFormProps) => {
  const { chatHistory, commands } = props.controls;
  const readText = useWindowTexts();
  const [text, setText] = createSignal('');
  const [chosenIds, setChosenIds] = createSignal<ReadonlySet<number>>(chooseFirstEvidence(props.subject));
  const evidence = props.subject.kind === 'player' ? chatHistory.listSpeechesOf(props.subject.accountId) : [];
  const send = (): void =>
    commands.sendReport({
      subject: props.subject,
      topicId: props.topicId,
      text: text().trim(),
      evidence: evidence.filter(({ id }) => chosenIds().has(id)).map((line) => line.text),
    });
  return (
    <>
      <h3 class={styles['heading']}>{readText('guide.help.request.emergency.heading')}</h3>
      <p>{readText('guide.help.request.emergency.desc')}</p>
      <LongTextField label="What happened?" text={text()} longestText={LONGEST_TEXT} onInput={setText} />
      <EvidenceField evidence={evidence} chosenIds={chosenIds()} onChange={setChosenIds} />
      <Show when={props.subject.kind === 'friend'}>
        <p>The hotel staff cannot read your conversation, so quote what your friend wrote.</p>
      </Show>
      <ButtonRow>
        <PushButton onPress={props.onChangeTopic}>{readText('generic.back')}</PushButton>
        <PushButton isMainAction isDisabled={text().trim() === ''} onPress={send}>
          {readText('guide.help.request.emergency.submit.button')}
        </PushButton>
      </ButtonRow>
    </>
  );
};
