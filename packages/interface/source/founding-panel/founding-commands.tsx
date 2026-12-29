import type { NewGroup } from '@volt/world';
import { Show } from 'solid-js';
import { describeShortage } from '../describe-shortage.ts';
import { followSource } from '../follow-source.ts';
import { priceInCredits } from '../price-in-credits.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { FoundingPanelProps } from './founding-panel-props.ts';
import styles from './founding-panel.module.css';
import { FOUNDING_STEPS } from './founding-steps.ts';
import { PurchaseBar } from './purchase-bar.tsx';

interface FoundingCommandsProps extends FoundingPanelProps {
  readonly draft: NewGroup;
  readonly stepIndex: number;
  readonly onChangeStep: (stepIndex: number) => void;
}

export const FoundingCommands = (props: FoundingCommandsProps) => {
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  const shortage = followSource(props.purse, (purse) => describeShortage(purse, priceInCredits(props.options.price)));
  const isFirstStep = () => props.stepIndex === 0;
  const isLastStep = () => props.stepIndex === FOUNDING_STEPS.length - 1;
  const hasIdentity = () => props.draft.name.trim() !== '' && props.draft.roomId > 0;
  const goBack = (): void =>
    isFirstStep() ? props.controls.groups.stopFounding() : props.onChangeStep(props.stepIndex - 1);
  const problem = () => (isClubMember() ? shortage() : 'HC membership required');
  return (
    <div class={styles['commands']}>
      <PushButton onPress={goBack}>{isFirstStep() ? 'Cancel' : '« Back'}</PushButton>
      <Show
        when={isLastStep()}
        fallback={
          <PushButton isDisabled={!hasIdentity()} onPress={() => props.onChangeStep(props.stepIndex + 1)}>
            Next Step »
          </PushButton>
        }
      >
        <PurchaseBar
          price={props.options.price}
          problem={problem()}
          onPurchase={() => props.controls.commands.found(props.draft)}
        />
      </Show>
    </div>
  );
};
