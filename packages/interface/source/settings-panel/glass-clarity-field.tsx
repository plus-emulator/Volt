import { For } from 'solid-js';
import { loadPanelArt } from '../panel-art.ts';
import styles from './glass-clarity-field.module.css';
import soundStyles from './sound-settings.module.css';

interface GlassClarityFieldProps {
  readonly frost: number;
  readonly onChange: (frost: number) => void;
}

const MOST_FROST = 100;
const FROST_STEP = 5;
const LEVELS = ['Clear', 'Standard', 'Frosted'];

export const GlassClarityField = (props: GlassClarityFieldProps) => {
  loadPanelArt('sound-settings');
  const level = () => LEVELS[Math.round((props.frost / MOST_FROST) * (LEVELS.length - 1))];
  return (
    <label class={styles['field']}>
      <span class={styles['title']}>Glass clarity</span>
      <input
        class={soundStyles['slider']}
        type="range"
        aria-label="Glass clarity"
        aria-valuetext={level()}
        min="0"
        max={MOST_FROST}
        step={FROST_STEP}
        value={props.frost}
        onInput={({ currentTarget }) => props.onChange(currentTarget.valueAsNumber)}
      />
      <span class={styles['levels']} aria-hidden="true">
        <For each={LEVELS}>{(name) => <span>{name}</span>}</For>
      </span>
    </label>
  );
};
