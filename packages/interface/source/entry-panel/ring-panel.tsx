import { Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './entry-panel.module.css';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

type RingStage = 'locked' | 'waiting' | 'unanswered';

interface RingPanelProps {
  readonly roomName: string;
  readonly stage: RingStage;
  readonly onRing?: () => void;
  readonly onClose: () => void;
}

const STAGE_TEXTS: Readonly<Record<RingStage, WindowTextKey>> = {
  locked: 'navigator.doorbell.info',
  waiting: 'navigator.doorbell.waiting',
  unanswered: 'navigator.doorbell.no.answer',
};

export const RingPanel = (props: RingPanelProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['place']} data-kind="doorbell">
      <Panel title={readText('navigator.doorbell.title')} rules={{ place: 'center' }} onClose={props.onClose}>
        <div class={styles['entry']}>
          <strong class={styles['name']}>{props.roomName}</strong>
          <output class={styles['text']}>{readText(STAGE_TEXTS[props.stage])}</output>
          <div class={styles['commands']}>
            <LinkButton onPress={props.onClose}>{readText('generic.cancel')}</LinkButton>
            <Show when={props.onRing}>
              {(ring) => <PushButton onPress={ring()}>{readText('navigator.doorbell.button.ring')}</PushButton>}
            </Show>
          </div>
        </div>
      </Panel>
    </div>
  );
};
