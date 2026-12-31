import type { ReportSubject } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import type { DraftReport } from './create-draft-report.ts';
import styles from './report-panel.module.css';
import { ReportStep } from './report-step.tsx';

interface MessageStepProps {
  readonly subject: ReportSubject;
  readonly draft: DraftReport;
}

const LONGEST_TEXT = 253;
const SHORTEST_TEXT = 15;

const findProblem = (text: string): WindowTextKey | undefined => {
  if (text === '') return 'help.cfh.error.nomsg';
  return text.length < SHORTEST_TEXT ? 'help.cfh.error.msgtooshort' : undefined;
};

export const MessageStep = (props: MessageStepProps) => {
  const readText = useWindowTexts();
  const [problem, setProblem] = createSignal<WindowTextKey>();
  const goOn = (): void => {
    const found = findProblem(props.draft.text().trim());
    setProblem(found);
    if (!found) props.draft.setPage('summary');
  };
  return (
    <ReportStep
      name="message"
      heading="help.emergency.main.step.one.title"
      text="help.emergency.main.step.one.description"
      onBack={() => props.draft.setPage('topics')}
      onContinue={goOn}
    >
      <div class={styles['message']}>
        <LongTextField
          label={readText('help.emergency.main.step.one.title')}
          hint={readText('help.emergency.main.step.one.entry.instruction')}
          text={props.draft.text()}
          longestText={LONGEST_TEXT}
          onInput={props.draft.setText}
        />
        <Show when={props.subject.kind === 'friend'}>
          <p>The hotel staff cannot read your conversation, so quote what your friend wrote.</p>
        </Show>
      </div>
      <Show when={problem()}>
        {(key) => <PlainAlert text={readText(key())} onClose={() => setProblem(undefined)} />}
      </Show>
    </ReportStep>
  );
};
