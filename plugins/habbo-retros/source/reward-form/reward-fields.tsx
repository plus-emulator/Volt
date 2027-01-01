import type { PluginApi, RewardDescriber } from '@volt/plugin-api';
import { Match, Show, Switch } from 'solid-js';
import { FurnitureField } from '../furniture-field/furniture-field.tsx';
import type { RewardLine } from '../generated/messages.ts';
import { HintedField } from '../hinted-field/hinted-field.tsx';
import { NumberField } from '../number-field/number-field.tsx';
import { RewardRow } from '../reward-row/reward-row.tsx';
import { CurrencyField } from './currency-field.tsx';
import { EffectFields } from './effect-fields.tsx';

interface RewardFieldsProps {
  readonly reward: RewardLine;
  readonly describe: RewardDescriber;
  readonly hotel: PluginApi;
  readonly onChange: (changes: Partial<RewardLine>) => void;
}

const LONGEST_BADGE_CODE = 35;
const HIGHEST_CURRENCY_AMOUNT = 1_000_000;
const HIGHEST_FURNITURE_AMOUNT = 100;

export const RewardFields = (props: RewardFieldsProps) => {
  const { text } = props.hotel;
  return (
    <>
      <Switch>
        <Match when={props.reward.kind === 'Currency'}>
          <CurrencyField pointsType={props.reward.currency} hotel={props.hotel} onChange={props.onChange} />
        </Match>
        <Match when={props.reward.kind === 'Furni'}>
          <Show when={props.reward.furniName !== ''}>
            <RewardRow rewards={[props.reward]} describe={props.describe} look="small" />
          </Show>
          <FurnitureField
            hotel={props.hotel}
            onPick={({ className, kind, typeId }) =>
              props.onChange({ furniName: className, furniClientId: typeId, wallFurni: kind === 'wall' })
            }
          />
        </Match>
        <Match when={props.reward.kind === 'Badge'}>
          <HintedField
            title={text('setup.badge')}
            hint={text('setup.badge_hint')}
            text={props.reward.badge}
            longestText={LONGEST_BADGE_CODE}
            onInput={(badge) => props.onChange({ badge })}
          />
        </Match>
        <Match when={props.reward.kind === 'Effect'}>
          <EffectFields reward={props.reward} hotel={props.hotel} onChange={props.onChange} />
        </Match>
      </Switch>
      <Show when={props.reward.kind === 'Currency' || props.reward.kind === 'Furni'}>
        <NumberField
          title={text('setup.amount')}
          value={props.reward.amount}
          lowest={1}
          highest={props.reward.kind === 'Furni' ? HIGHEST_FURNITURE_AMOUNT : HIGHEST_CURRENCY_AMOUNT}
          onChange={(amount) => props.onChange({ amount })}
        />
      </Show>
    </>
  );
};
