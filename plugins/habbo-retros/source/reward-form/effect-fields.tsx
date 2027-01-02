import { NumberField } from '../number-field/number-field.tsx';
import { SECONDS_PER_MINUTE } from '../read-reward.ts';
import type { KindFieldsProps } from './reward-fields.tsx';
import styles from './reward-form.module.css';

const HIGHEST_EFFECT_ID = 99_999;
const LONGEST_MINUTES = 525_600;

export const EffectFields = (props: KindFieldsProps) => (
  <div class={styles['row']}>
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
  </div>
);
