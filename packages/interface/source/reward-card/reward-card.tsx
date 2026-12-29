import type { TransactionReward } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { DialogCard } from '../dialog-card/dialog-card.tsx';
import { ExchangeParts } from '../exchange-parts/exchange-parts.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface RewardCardProps {
  readonly reward: TransactionReward;
  readonly loadDescriber: BuildingControls['loadDescriber'];
  readonly onClose: () => void;
}

export const RewardCard = (props: RewardCardProps) => {
  const describer = createMemo(() => props.loadDescriber());
  const hasCredits = () => props.reward.parts.some(({ furniture }) => !furniture);
  return (
    <DialogCard
      title="Your reward"
      text={props.reward.text || 'Congratulations! This is for you.'}
      field={() => (
        <>
          <ExchangeParts parts={props.reward.parts} describe={describer()} />
          <Show when={hasCredits()}>
            <span>You can collect the credits in your earnings.</span>
          </Show>
        </>
      )}
      onClose={props.onClose}
    >
      {(close) => <PushButton onPress={close}>Great!</PushButton>}
    </DialogCard>
  );
};
