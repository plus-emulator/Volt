import type { BullyReportOutcome } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { readPlainText } from '../read-plain-text.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './bully-report.module.css';

type AnsweredOutcome = Exclude<BullyReportOutcome, 'undecided'>;

interface BullyReportAnswerProps {
  readonly outcome: AnsweredOutcome;
  readonly onClose: () => void;
}

interface AnswerKeys {
  readonly caption: WindowTextKey;
  readonly body: WindowTextKey;
  readonly note: WindowTextKey;
}

const ANSWER_KEYS: Readonly<Record<AnsweredOutcome, AnswerKeys>> = {
  sent: {
    caption: 'guide.bully.request.reporter.sent.caption',
    body: 'guide.bully.request.reporter.sent.body',
    note: 'guide.bully.request.reporter.note',
  },
  blocked: {
    caption: 'guide.bully.request.reporter.blocked.caption',
    body: 'guide.bully.request.reporter.blocked.body',
    note: 'guide.bully.request.reporter.blocked.note',
  },
  silent: {
    caption: 'guide.bully.request.reporter.nochat.caption',
    body: 'guide.bully.request.reporter.nochat.body',
    note: 'guide.bully.request.reporter.nochat.note',
  },
  alreadyReported: {
    caption: 'guide.bully.request.reporter.alreadyreported.caption',
    body: 'guide.bully.request.reporter.alreadyreported.body',
    note: 'guide.bully.request.reporter.alreadyreported.note',
  },
  tooSoon: {
    caption: 'guide.bully.request.reporter.tooquick.caption',
    body: 'guide.bully.request.reporter.tooquick.body',
    note: 'guide.bully.request.reporter.tooquick.note',
  },
  valid: {
    caption: 'guide.bully.request.reporter.valid.caption',
    body: 'guide.bully.request.reporter.valid.body',
    note: 'guide.bully.request.reporter.note',
  },
  invalid: {
    caption: 'guide.bully.request.reporter.invalid.caption',
    body: 'guide.bully.request.reporter.invalid.body',
    note: 'guide.bully.request.reporter.note',
  },
};

const ANSWER_RULES: WindowRules = { size: [369, 304], place: 'center', margins: [44, 12, 6], dragArea: 'title' };

export const BullyReportAnswer = (props: BullyReportAnswerProps) => {
  loadPanelArt('help');
  const text = useWindowTexts();
  const word = (part: keyof AnswerKeys): string => readPlainText(text(ANSWER_KEYS[props.outcome][part]));
  return (
    <Panel
      title={text('guide.bully.request.reporter.title')}
      frame="illumina"
      rules={ANSWER_RULES}
      onClose={props.onClose}
    >
      <div class={styles['answer']}>
        <h3 class={styles['answerHeading']}>{word('caption')}</h3>
        <p class={styles['answerText']}>{word('body')}</p>
        <span class={styles['picture']}>
          <ArtIcon name="help-bully" title="" />
        </span>
        <p class={styles['note']}>
          <ArtIcon name="help-notification" title="" />
          {word('note')}
        </p>
        <div class={styles['close']}>
          <LookButton look="etched" onPress={props.onClose}>
            {text('alert.close.button')}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
