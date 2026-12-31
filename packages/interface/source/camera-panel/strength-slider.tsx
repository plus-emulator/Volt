import { createSignal } from 'solid-js';
import styles from './photo-editor.module.css';
import type { PhotoLayer } from './develop-photo.ts';

interface StrengthSliderProps {
  readonly layer: PhotoLayer;
  readonly onChange: (strength: number) => void;
}

const PERCENT = 100;

export const StrengthSlider = (props: StrengthSliderProps) => {
  const [held, setHeld] = createSignal(() => props.layer.strength);
  const readStrength = (input: HTMLInputElement) => input.valueAsNumber / PERCENT;
  return (
    <label class={styles['strength']} style={{ '--strength': held() }}>
      <span>
        {props.layer.effect.title} {Math.floor(props.layer.strength * PERCENT)}%
      </span>
      <input
        type="range"
        max={PERCENT}
        value={held() * PERCENT}
        onInput={({ currentTarget }) => setHeld(readStrength(currentTarget))}
        onChange={({ currentTarget }) => props.onChange(readStrength(currentTarget))}
      />
    </label>
  );
};
