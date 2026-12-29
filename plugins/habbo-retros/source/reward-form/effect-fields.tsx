import type { PluginApi } from '@volt/plugin-api';
import type { RewardLine } from '../generated/messages.ts';
import { NumberField } from '../number-field/number-field.tsx';

interface EffectFieldsProps {
  readonly reward: RewardLine;
  readonly hotel: PluginApi;
  readonly onChange: (changes: Partial<RewardLine>) => void;
}

const HIGHEST_EFFECT_ID = 99_999;
const LONGEST_MINUTES = 525_600;
const SECONDS_PER_MINUTE = 60;

export const EffectFields = (props: EffectFieldsProps) => (
  <>
    <NumberField
      title={props.hotel.text('setup.effect')}
      value={props.reward.effectId}
      lowest={0}
      highest={HIGHEST_EFFECT_ID}
      onChange={(effectId) => props.onChange({ effectId })}
    />
    <NumberField
      title={props.hotel.text('setup.minutes')}
      value={props.reward.effectSeconds / SECONDS_PER_MINUTE}
      lowest={1}
      highest={LONGEST_MINUTES}
      onChange={(minutes) => props.onChange({ effectSeconds: minutes * SECONDS_PER_MINUTE })}
    />
  </>
);
