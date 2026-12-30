import type { CreditsContent } from '@volt/world';
import type { ContentsControls } from '../contents-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';

interface CreditsPanelProps {
  readonly offer: CreditsContent;
  readonly controls: ContentsControls;
}

export const CreditsPanel = (props: CreditsPanelProps) => {
  loadPanelArt('plain-buttons');
  const { close } = props.controls.contents;
  const redeem = (): void => {
    props.controls.redeemCredits(props.offer.furnitureId);
    close();
  };
  return (
    <QuestionPanel
      title="Exchange for credits"
      look="exchange"
      refusal="Keep it"
      consent="Exchange"
      onRefuse={close}
      onConsent={redeem}
    >
      Exchange this furniture for {props.offer.credits} credits? It leaves the room for good.
    </QuestionPanel>
  );
};
