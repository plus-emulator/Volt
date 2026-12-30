import { For } from 'solid-js';
import styles from './color-choice.module.css';

export interface ColorOption {
  readonly name: string;
  readonly hexCode: string;
}

export interface ColorChoiceProps {
  readonly options: readonly ColorOption[];
  readonly chosenCode: string;
  readonly onChoose: (hexCode: string) => void;
  readonly look?: 'swatch';
}

export const ColorChoice = (props: ColorChoiceProps) => (
  <fieldset class={styles['colors']} data-look={props.look} aria-label="Colour">
    <For each={props.options}>
      {({ hexCode, name }) => (
        <button
          class={styles['color']}
          type="button"
          title={name}
          aria-label={name}
          aria-pressed={hexCode === props.chosenCode ? 'true' : 'false'}
          style={{ '--color': `#${hexCode}` }}
          onClick={() => props.onChoose(hexCode)}
        />
      )}
    </For>
  </fieldset>
);
