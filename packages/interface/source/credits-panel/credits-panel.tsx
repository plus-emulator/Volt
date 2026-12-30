import type { CreditsContent } from '@volt/world';
import type { ContentsControls } from '../contents-controls.ts';
import { QuestionPanel } from '../question-panel/question-panel.tsx';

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
    <QuestionPanel
      title="Exchange for credits"
      frame="blue"
      refusal="Keep it"
      consent="Exchange"
      onRefuse={close}
      onConsent={redeem}
    >
      Exchange this furniture for <b>{props.offer.credits} credits</b>? It leaves the room for good.
    </QuestionPanel>
  );
};
