import { type Element as SolidElement, Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import { type ButtonLook, LookButton } from '../look-button/look-button.tsx';
import type { Frame } from '../panel/frames.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import styles from './question-panel.module.css';

interface QuestionLook {
  readonly button?: ButtonLook;
  readonly frame?: Frame;
  readonly rules: WindowRules;
}

const LOOKS = {
  exchange: { frame: 'blue', rules: { size: [315, 165] } },
  friendLock: { button: 'etched', frame: 'illumina', rules: { size: [309, 'auto'], place: 'center' } },
  product: { button: 'thick', rules: { size: [388, 220], place: 'center', margins: [36, 3, 3] } },
} as const satisfies Record<string, QuestionLook>;

interface QuestionPanelProps {
  readonly title: string;
  readonly look: keyof typeof LOOKS;
  readonly picture?: SolidElement;
  readonly children: SolidElement;
  readonly warning?: string;
  readonly refusal: string;
  readonly consent: string;
  readonly hasWideConsent?: boolean;
  readonly isDisabled?: boolean;
  readonly onRefuse: () => void;
  readonly onConsent: () => void;
}

export const QuestionPanel = (props: QuestionPanelProps) => {
  const look = (): QuestionLook => LOOKS[props.look];
  return (
    <Panel title={props.title} frame={look().frame} rules={look().rules} onClose={props.onRefuse}>
      <div class={styles['question']} data-look={props.look}>
        <Show when={props.look === 'product'}>
          <span class={styles['picture']}>{props.picture}</span>
        </Show>
        <p class={styles['text']}>{props.children}</p>
        <Show when={props.warning}>
          <em class={styles['warning']}>{props.warning}</em>
        </Show>
        <div class={styles['answers']} data-wide={props.hasWideConsent ? '' : undefined}>
          <Show
            when={props.look === 'product'}
            fallback={
              <LookButton look={look().button} onPress={props.onRefuse}>
                {props.refusal}
              </LookButton>
            }
          >
            <LinkButton onPress={props.onRefuse}>{props.refusal}</LinkButton>
          </Show>
          <LookButton look={look().button} isDisabled={props.isDisabled ?? false} onPress={props.onConsent}>
            {props.consent}
          </LookButton>
        </div>
      </div>
    </Panel>
  );
};
