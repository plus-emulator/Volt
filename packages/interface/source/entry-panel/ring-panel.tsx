import { Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './entry-panel.module.css';

type RingStage = 'locked' | 'waiting' | 'unanswered';

interface RingPanelProps {
  readonly roomName: string;
  readonly stage: RingStage;
  readonly onRing?: () => void;
  readonly onClose: () => void;
}

const STAGE_TEXTS: Readonly<Record<RingStage, string>> = {
  locked: 'This room is locked. You need to ring the doorbell to enter.',
  waiting: 'The doorbell is ringing, waiting for someone to open the door...',
  unanswered: 'No answer.',
};

export const RingPanel = (props: RingPanelProps) => (
  <div class={styles['place']} data-kind="doorbell">
    <Panel title="Doorbell" rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['entry']}>
        <strong class={styles['name']}>{props.roomName}</strong>
        <output class={styles['text']}>{STAGE_TEXTS[props.stage]}</output>
        <div class={styles['commands']}>
          <LinkButton onPress={props.onClose}>Cancel</LinkButton>
          <Show when={props.onRing}>{(ring) => <PushButton onPress={ring()}>Ring doorbell</PushButton>}</Show>
        </div>
      </div>
    </Panel>
  </div>
);
