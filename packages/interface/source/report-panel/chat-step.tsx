import { createSignal, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './chat-step.module.css';
import type { DraftReport } from './create-draft-report.ts';
import { ReportStep } from './report-step.tsx';

interface ChatStepProps {
  readonly draft: DraftReport;
}

const LIKELY_ROW_HEIGHT = 20;

export const ChatStep = (props: ChatStepProps) => {
  const readText = useWindowTexts();
  const [isMissing, setIsMissing] = createSignal(false);
  const evidence = () => props.draft.evidence;
  const goOn = (): void => {
    if (evidence().listChosen().length === 0) setIsMissing(true);
    else props.draft.setPage('topics');
  };
  return (
    <ReportStep
      name="chat"
      heading="help.emergency.chat_report.subtitle"
      text="help.emergency.chat_report.description"
      onBack={() => props.draft.setPage('players')}
      onContinue={goOn}
    >
      <div class={styles['lines']}>
        <VirtualList
          count={evidence().speeches().length}
          firstPosition={0}
          likelyRowHeight={LIKELY_ROW_HEIGHT}
          isLastRowOwn={false}
        >
          {(position) => (
            <Show when={evidence().speeches()[position]}>
              {(line) => (
                <div class={styles['line']}>
                  <CheckField
                    title={line().text}
                    isChecked={evidence().chosenIds().has(line().id)}
                    onChange={() => evidence().toggle(line())}
                  />
                </div>
              )}
            </Show>
          )}
        </VirtualList>
      </div>
      <Show when={isMissing()}>
        <PlainAlert text={readText('help.cfh.error.chatmissing')} onClose={() => setIsMissing(false)} />
      </Show>
    </ReportStep>
  );
};
