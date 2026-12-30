import type { NewGroup } from '@volt/world';
import { followSource } from '../follow-source.ts';
import type { GroupWord } from '../group-words/group-words.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './founding-commands.module.css';
import type { FoundingPanelProps } from './founding-panel-props.ts';

interface FoundingPurchaseProps extends FoundingPanelProps {
  readonly draft: NewGroup;
  readonly word: GroupWord;
}

export const FoundingPurchase = (props: FoundingPurchaseProps) => {
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  return (
    <div class={styles['buy']} data-locked={isClubMember() ? undefined : ''}>
      <img src={props.controls.locateImage('guilds/gcreate_icon_credit.png')} alt="" />
      <span class={styles['price']}>
        {props.word('group.create.confirm.buyinfo', 'Create a group for %amount% credits', {
          amount: String(props.options.price),
        })}
      </span>
      <PushButton isDisabled={!isClubMember()} onPress={() => props.controls.commands.found(props.draft)}>
        {props.word('group.create.confirm.buy', 'Purchase')}
      </PushButton>
    </div>
  );
};
