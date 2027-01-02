import type { RewardDescriber } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { FurnitureField } from '../furniture-field/furniture-field.tsx';
import { readReward } from '../read-reward.ts';
import { SmallRewardPicture } from '../reward-picture/reward-picture.tsx';
import { AmountField } from './amount-field.tsx';
import type { KindFieldsProps } from './reward-fields.tsx';
import styles from './reward-form.module.css';

interface FurnitureFieldsProps extends KindFieldsProps {
  readonly describe: RewardDescriber;
}

const HIGHEST_AMOUNT = 100;

export const FurnitureFields = (props: FurnitureFieldsProps) => {
  const pickedReward = () => ({ ...props.reward, amount: 1 });
  return (
    <>
      <Show when={props.reward.furniName !== ''}>
        <div class={styles['picked']}>
          <SmallRewardPicture reward={pickedReward()} describe={props.describe} />
          {props.describe(readReward(pickedReward())).title}
        </div>
      </Show>
      <div class={styles['row']}>
        <FurnitureField
          hotel={props.hotel}
          onPick={({ className, kind, typeId }) =>
            props.onChange({ furniName: className, furniClientId: typeId, wallFurni: kind === 'wall' })
          }
        />
        <AmountField
          value={props.reward.amount}
          highest={HIGHEST_AMOUNT}
          hotel={props.hotel}
          onChange={props.onChange}
        />
      </div>
    </>
  );
};
