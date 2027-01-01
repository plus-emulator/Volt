import { Show } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { isWebAddress } from '../is-web-address.ts';
import type { CreditsContent } from '../opened-furniture.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './credits-panel.module.css';

interface CreditsPanelProps {
  readonly offer: CreditsContent;
  readonly controls: ContentsControls;
}

export const CreditsPanel = (props: CreditsPanelProps) => {
  const readText = useWindowTexts();
  const { close } = props.controls;
  const redeem = (): void => {
    props.controls.commands.redeemCredits(props.offer.furnitureId);
    close();
  };
  const explanationUrl = () => readText('widget.furni.info.url');
  return (
    <QuestionPanel
      title={readText('catalog.redeem.dialog.title')}
      look="exchange"
      refusal={readText('generic.cancel')}
      consent={readText('catalog.redeem.dialog.button.exchange')}
      onRefuse={close}
      onConsent={redeem}
    >
      {readText('widgets.furniture.credit.redeem.value', { value: props.offer.credits })}
      <Show when={isWebAddress(explanationUrl())}>
        <a class={styles['explanation']} href={explanationUrl()} target="_blank" rel="noreferrer">
          {readText('catelog.redeem.dialog.readmore.description')}
        </a>
      </Show>
    </QuestionPanel>
  );
};
