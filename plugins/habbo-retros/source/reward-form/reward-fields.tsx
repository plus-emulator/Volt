import type { PluginApi, RewardDescriber } from '@volt/plugin-api';
import { Match, Switch } from 'solid-js';
import type { RewardLine } from '../generated/messages.ts';
import { HintedField } from '../hinted-field/hinted-field.tsx';
import { CurrencyFields } from './currency-fields.tsx';
import { EffectFields } from './effect-fields.tsx';
import { FurnitureFields } from './furniture-fields.tsx';

export interface KindFieldsProps {
  readonly reward: RewardLine;
  readonly hotel: PluginApi;
  readonly onChange: (changes: Partial<RewardLine>) => void;
}

interface RewardFieldsProps extends KindFieldsProps {
  readonly describe: RewardDescriber;
}

const LONGEST_BADGE_CODE = 35;

export const RewardFields = (props: RewardFieldsProps) => {
  const { text } = props.hotel;
  return (
    <Switch>
      <Match when={props.reward.kind === 'Currency'}>
        <CurrencyFields reward={props.reward} hotel={props.hotel} onChange={props.onChange} />
      </Match>
      <Match when={props.reward.kind === 'Furni'}>
        <FurnitureFields {...props} />
      </Match>
      <Match when={props.reward.kind === 'Badge'}>
        <HintedField
          title={text('setup.badge')}
          hint={text('setup.badge_hint')}
          example=""
          text={props.reward.badge}
          longestText={LONGEST_BADGE_CODE}
          onInput={(badge) => props.onChange({ badge })}
        />
      </Match>
      <Match when={props.reward.kind === 'Effect'}>
        <EffectFields reward={props.reward} hotel={props.hotel} onChange={props.onChange} />
      </Match>
    </Switch>
  );
};
