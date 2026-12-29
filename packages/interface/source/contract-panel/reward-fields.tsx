import { LONGEST_REWARD_TEXT } from '@volt/world';
import { Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { LabelledField } from '../labelled-field/labelled-field.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { LongTextField } from '../text-field/long-text-field.tsx';
import type { ContractFieldsProps } from './contract-fields-props.ts';

const EARNING_SOURCES: readonly SelectOption<number>[] = [
  { value: 11, title: 'Games' },
  { value: 13, title: 'Agencies' },
];

export const RewardFields = (props: ContractFieldsProps) => (
  <>
    <LabelledField title="Message with the reward (optional)">
      <LongTextField
        label="Message with the reward"
        longestText={LONGEST_REWARD_TEXT}
        text={props.contract.text}
        onInput={(text) => props.onChange({ text })}
      />
    </LabelledField>
    <CheckField
      title="Show the reward in a window at once"
      isChecked={props.contract.isShownAtOnce}
      onChange={(isShownAtOnce) => props.onChange({ isShownAtOnce })}
    />
    <Show when={props.contract.reward.some(({ furniture }) => !furniture)}>
      <SelectField
        title="The credits appear in the earnings under"
        options={EARNING_SOURCES}
        value={props.contract.earningSource}
        onChange={(earningSource) => props.onChange({ earningSource })}
      />
    </Show>
  </>
);
