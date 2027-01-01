import type { NewGroup } from '@volt/world';
import type { Confirmation } from '../create-confirmation.ts';
import { followSource } from '../follow-source.ts';
import type { TextReader } from '../window-texts.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './founding-commands.module.css';
import type { FoundingPanelProps } from './founding-panel-props.ts';

interface FoundingPurchaseProps extends FoundingPanelProps {
  readonly draft: NewGroup;
  readonly purchase: Confirmation;
  readonly word: TextReader;
}

export const FoundingPurchase = (props: FoundingPurchaseProps) => {
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  const credits = followSource(props.purse, (purse) => purse.credits);
  const canBuy = () => isClubMember() && credits() >= props.options.price && props.purchase.stage() !== 'waiting';
  return (
    <div class={styles['buy']} data-locked={isClubMember() ? undefined : ''}>
      <img src={props.controls.locateImage('guilds/gcreate_icon_credit.png')} alt="" />
      <span class={styles['price']}>
        {props.word('group.create.confirm.buyinfo', {
          amount: String(props.options.price),
        })}
      </span>
      <PushButton
        isDisabled={!canBuy()}
        onPress={() => props.purchase.send(() => props.controls.commands.found(props.draft))}
      >
        {props.word('group.create.confirm.buy')}
      </PushButton>
    </div>
  );
};
