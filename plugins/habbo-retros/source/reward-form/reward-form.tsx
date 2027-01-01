import {
  CheckField,
  CREDITS_TYPE,
  LookButton,
  type PluginApi,
  type RewardDescriber,
  SelectField,
} from '@volt/plugin-api';
import { createSignal, Show } from 'solid-js';
import type { RewardKind, RewardLine } from '../generated/messages.ts';
import { NumberField } from '../number-field/number-field.tsx';
import { RewardFields } from './reward-fields.tsx';
import styles from './reward-form.module.css';

interface RewardFormProps {
  readonly isBonus: boolean;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
  readonly onAdd: (reward: RewardLine) => void;
}

const REWARD_KINDS: readonly RewardKind[] = ['Currency', 'Furni', 'Badge', 'Effect'];
const FIRST_BONUS_DAY = 7;
const EARLIEST_BONUS_DAY = 2;
const LATEST_BONUS_DAY = 365;

const EMPTY_REWARD: RewardLine = {
  day: 0,
  repeat: false,
  kind: 'Currency',
  currency: CREDITS_TYPE,
  amount: 100,
  furniId: 0,
  furniName: '',
  furniClientId: 0,
  wallFurni: false,
  badge: '',
  effectId: 0,
  effectSeconds: 3600,
};

const isComplete = ({ badge, effectId, furniName, kind }: RewardLine): boolean => {
  if (kind === 'Furni') return furniName !== '';
  if (kind === 'Badge') return badge !== '';
  return kind === 'Currency' || effectId > 0;
};

export const RewardForm = (props: RewardFormProps) => {
  const { text } = props.hotel;
  const [reward, setReward] = createSignal<RewardLine>({
    ...EMPTY_REWARD,
    day: props.isBonus ? FIRST_BONUS_DAY : 0,
  });
  const change = (changes: Partial<RewardLine>): void => {
    setReward((known) => ({ ...known, ...changes }));
  };
  return (
    <div class={styles['form']}>
      <div class={styles['row']}>
        <Show when={props.isBonus}>
          <NumberField
            title={text('setup.day')}
            value={reward().day}
            lowest={EARLIEST_BONUS_DAY}
            highest={LATEST_BONUS_DAY}
            isNarrow
            onChange={(day) => change({ day })}
          />
        </Show>
        <SelectField
          title={text('setup.kind')}
          options={REWARD_KINDS.map((value) => ({ value, title: text(`setup.kind.${value}`) }))}
          value={reward().kind}
          onChange={(kind) => change({ kind, amount: kind === 'Currency' ? EMPTY_REWARD.amount : 1 })}
        />
      </div>
      <RewardFields reward={reward()} describe={props.describe} hotel={props.hotel} onChange={change} />
      <div class={styles['commands']}>
        <Show when={props.isBonus}>
          <CheckField
            title={text('setup.repeat')}
            isChecked={reward().repeat}
            onChange={(repeat) => change({ repeat })}
          />
        </Show>
        <LookButton look="plain" isDisabled={!isComplete(reward())} onPress={() => props.onAdd({ ...reward() })}>
          {text('setup.add')}
        </LookButton>
      </div>
    </div>
  );
};
