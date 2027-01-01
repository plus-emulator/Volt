import type { RewardDescriber } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { FurnitureField } from '../furniture-field/furniture-field.tsx';
import { readReward } from '../read-reward.ts';
import { RewardPicture } from '../reward-picture/reward-picture.tsx';
import { AmountField } from './amount-field.tsx';
import type { KindFieldsProps } from './reward-fields.tsx';
import styles from './reward-form.module.css';

interface FurnitureFieldsProps extends KindFieldsProps {
  readonly describe: RewardDescriber;
}

const PICTURE_ROOM = 32;
const HIGHEST_AMOUNT = 100;

export const FurnitureFields = (props: FurnitureFieldsProps) => {
  const pickedReward = () => ({ ...props.reward, amount: 1 });
  return (
    <>
      <Show when={props.reward.furniName !== ''}>
        <div class={styles['picked']}>
          <span class={styles['picture']}>
            <RewardPicture reward={pickedReward()} room={PICTURE_ROOM} describe={props.describe} />
          </span>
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
