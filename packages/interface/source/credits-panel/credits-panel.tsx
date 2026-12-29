import type { CreditsContent } from '@volt/world';
import type { ContentsControls } from '../contents-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './credits-panel.module.css';

interface CreditsPanelProps {
  readonly offer: CreditsContent;
  readonly controls: ContentsControls;
}

export const CreditsPanel = (props: CreditsPanelProps) => {
  const { close } = props.controls.contents;
  const redeem = (): void => {
    props.controls.redeemCredits(props.offer.furnitureId);
    close();
  };
  return (
    <Panel title="Exchange for credits" onClose={close}>
      <div class={styles['offer']}>
        <p class={styles['question']}>
          Exchange this furniture for <b>{props.offer.credits} credits</b>? It leaves the room for good.
        </p>
        <div class={styles['commands']}>
          <PushButton onPress={close}>Keep it</PushButton>
          <PushButton onPress={redeem}>Exchange</PushButton>
        </div>
      </div>
    </Panel>
  );
};
