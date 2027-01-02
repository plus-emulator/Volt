import { Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import styles from './chat-step.module.css';
import type { DraftReport } from './create-draft-report.ts';
import { ReportStep } from './report-step.tsx';

interface ChatStepProps {
  readonly draft: DraftReport;
  readonly onBack: () => void;
}

const LIKELY_ROW_HEIGHT = 20;

export const ChatStep = (props: ChatStepProps) => {
  const evidence = () => props.draft.evidence;
  return (
    <ReportStep
      name="chat"
      heading="help.emergency.chat_report.subtitle"
      text="help.emergency.chat_report.description"
      onBack={props.onBack}
      findProblem={() => (evidence().listChosen().length === 0 ? 'help.cfh.error.chatmissing' : undefined)}
      onContinue={() => props.draft.setPage('topics')}
    >
      <div class={styles['lines']}>
        <VirtualList count={evidence().lines().length} likelyRowHeight={LIKELY_ROW_HEIGHT}>
          {(position) => (
            <Show when={evidence().lines()[position]}>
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
    </ReportStep>
  );
};
