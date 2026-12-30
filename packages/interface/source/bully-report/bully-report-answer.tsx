import type { BullyReportOutcome } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './bully-report.module.css';

interface BullyReportAnswerProps {
  readonly outcome: BullyReportOutcome;
  readonly onClose: () => void;
}

interface AnswerWords {
  readonly heading: string;
  readonly text: string;
  readonly note: string;
}

const BLOCK_NOTE = 'You can also keep away a player who bothers you: choose them in the room and block them.';
const STAFF_NOTE = 'When you feel unsafe, you can still call the hotel staff for help instead.';

const ANSWER_WORDS: Readonly<Record<BullyReportOutcome, AnswerWords>> = {
  sent: {
    heading: 'Thank you, your report was sent.',
    text: 'Other players look at what happened and decide together. We tell you what they found.',
    note: BLOCK_NOTE,
  },
  blocked: {
    heading: 'You cannot report bullies now.',
    text: 'Too many of your earlier reports were found to be unfounded.',
    note: BLOCK_NOTE,
  },
  silent: {
    heading: 'This report was not sent.',
    text: 'The player you chose has not said anything, so there is nothing to look at.',
    note: STAFF_NOTE,
  },
  alreadyReported: {
    heading: 'Already reported.',
    text: 'Someone else reported the same player, and that report is being looked at now.',
    note: STAFF_NOTE,
  },
};

const ANSWER_RULES: WindowRules = { size: [369, 304], margins: [31, 11, 38], dragArea: 'title' };

export const BullyReportAnswer = (props: BullyReportAnswerProps) => {
  loadPanelArt('help');
  const words = () => ANSWER_WORDS[props.outcome];
  return (
    <Panel title="Your bully report" frame="illumina" rules={ANSWER_RULES} onClose={props.onClose}>
      <div class={styles['answer']}>
        <h3 class={styles['answerHeading']}>{words().heading}</h3>
        <p class={styles['answerText']}>{words().text}</p>
        <span class={styles['picture']}>
          <ArtIcon name="help-bully" title="" />
        </span>
        <p class={styles['note']}>
          <ArtIcon name="help-notification" title="" />
          {words().note}
        </p>
        <div class={styles['close']}>
          <PushButton onPress={props.onClose}>Close</PushButton>
        </div>
      </div>
    </Panel>
  );
};
