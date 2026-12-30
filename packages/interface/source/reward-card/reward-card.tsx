import type { TransactionReward } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { ExchangeParts } from '../exchange-parts/exchange-parts.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';

interface RewardCardProps {
  readonly reward: TransactionReward;
  readonly loadDescriber: BuildingControls['loadDescriber'];
  readonly onClose: () => void;
}

export const RewardCard = (props: RewardCardProps) => {
  const readText = useWindowTexts();
  const describer = createMemo(() => props.loadDescriber());
  const hasCredits = () => props.reward.parts.some(({ furniture }) => !furniture);
  return (
    <ModalCard
      title={readText('wiredrewards.title')}
      text={props.reward.text || readText('wiredrewards.desc_default')}
      field={() => (
        <>
          <ExchangeParts parts={props.reward.parts} describe={describer()} />
          <Show when={hasCredits()}>
            <span>
              <StyledText name="wiredrewards.earnings" />
            </span>
          </Show>
        </>
      )}
      onClose={props.onClose}
    >
      {(close) => <PushButton onPress={close}>{readText('wiredrewards.ok')}</PushButton>}
    </ModalCard>
  );
};
