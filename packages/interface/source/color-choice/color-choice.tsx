import { For } from 'solid-js';
import styles from './color-choice.module.css';

export interface ColorOption {
  readonly name: string;
  readonly hexCode: string;
  readonly secondHexCode?: string;
  readonly id?: string;
}

export interface ColorChoiceProps {
  readonly options: readonly ColorOption[];
  readonly chosenCode: string;
  readonly onChoose: (code: string) => void;
  readonly look?: 'palette' | 'swatch';
}

export const ColorChoice = (props: ColorChoiceProps) => (
  <fieldset class={styles['colors']} data-look={props.look} aria-label="Colour">
    <For each={props.options}>
      {({ hexCode, id = hexCode, name, secondHexCode }) => (
        <button
          class={styles['color']}
          type="button"
          title={name}
          aria-label={name}
          aria-pressed={id === props.chosenCode ? 'true' : 'false'}
          style={{ '--color': `#${hexCode}`, '--second-color': secondHexCode && `#${secondHexCode}` }}
          onClick={() => props.onChoose(id)}
        />
      )}
    </For>
  </fieldset>
);
