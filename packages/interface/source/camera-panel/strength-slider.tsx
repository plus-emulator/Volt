import styles from './photo-editor.module.css';
import type { PhotoLayer } from './develop-photo.ts';

interface StrengthSliderProps {
  readonly layer: PhotoLayer;
  readonly onChange: (strength: number) => void;
}

const PERCENT = 100;

export const StrengthSlider = (props: StrengthSliderProps) => (
  <label class={styles['strength']} style={{ '--strength': props.layer.strength }}>
    <span>
      {props.layer.effect.title} {Math.floor(props.layer.strength * PERCENT)}%
    </span>
    <input
      type="range"
      max={PERCENT}
      value={props.layer.strength * PERCENT}
      onInput={({ currentTarget }) => props.onChange(currentTarget.valueAsNumber / PERCENT)}
    />
  </label>
);
