import { type PluginApi, SelectField } from '@volt/plugin-api';
import { createSignal, Show } from 'solid-js';
import type { RewardLine } from '../generated/messages.ts';
import { NumberField } from '../number-field/number-field.tsx';

interface CurrencyFieldProps {
  readonly pointsType: number;
  readonly hotel: PluginApi;
  readonly onChange: (changes: Pick<RewardLine, 'currency'>) => void;
}

const CURRENCY_CHOICES = ['-1', '0', '5', 'other'];
const HIGHEST_POINTS_TYPE = 2_147_483_647;

export const CurrencyField = (props: CurrencyFieldProps) => {
  const { text } = props.hotel;
  const [choice, setChoice] = createSignal('-1');
  return (
    <>
      <SelectField
        title={text('setup.currency')}
        options={CURRENCY_CHOICES.map((value) => ({ value, title: text(`setup.currency.${value}`) }))}
        value={choice()}
        onChange={(chosen) => {
          setChoice(chosen);
          if (chosen !== 'other') props.onChange({ currency: Number(chosen) });
        }}
      />
      <Show when={choice() === 'other'}>
        <NumberField
          title={text('setup.type')}
          value={props.pointsType}
          lowest={0}
          highest={HIGHEST_POINTS_TYPE}
          onChange={(currency) => props.onChange({ currency })}
        />
      </Show>
    </>
  );
};
