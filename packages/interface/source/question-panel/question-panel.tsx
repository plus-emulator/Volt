import type { Element as SolidElement } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './question-panel.module.css';

interface QuestionPanelProps {
  readonly title: string;
  readonly children: SolidElement;
  readonly refusal: string;
  readonly consent: string;
  readonly isDisabled?: boolean;
  readonly onRefuse: () => void;
  readonly onConsent: () => void;
}

export const QuestionPanel = (props: QuestionPanelProps) => (
  <Panel title={props.title} onClose={props.onRefuse}>
    <div class={styles['question']}>
      <p>{props.children}</p>
      <div class={styles['answers']}>
        <PushButton onPress={props.onRefuse}>{props.refusal}</PushButton>
        <PushButton isMainAction isDisabled={props.isDisabled ?? false} onPress={props.onConsent}>
          {props.consent}
        </PushButton>
      </div>
    </div>
  </Panel>
);
