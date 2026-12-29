import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import styles from './color-palette.module.css';
import type { FigureColor } from './figure-rules.ts';

interface ColorPaletteProps {
  readonly title: string;
  readonly colors: readonly FigureColor[];
  readonly chosenId: number | undefined;
  readonly canWear: (color: FigureColor) => boolean;
  readonly onChoose: (color: FigureColor) => void;
}

const nameColor = ({ hexCode, isClubOnly }: FigureColor): string =>
  isClubOnly ? `${hexCode}, for club members` : hexCode;

export const ColorPalette = (props: ColorPaletteProps) => (
  <fieldset class={styles['palette']} aria-label={props.title}>
    <For each={props.colors}>
      {(color) => (
        <button
          class={styles['color']}
          type="button"
          title={nameColor(color)}
          aria-label={nameColor(color)}
          aria-pressed={props.chosenId === color.id ? 'true' : 'false'}
          data-club={color.isClubOnly ? '' : undefined}
          data-locked={props.canWear(color) ? undefined : ''}
          style={{ '--color': color.hexCode }}
          onClick={() => props.onChoose(color)}
        >
          <Show when={color.isClubOnly}>
            <span class={styles['club']}>
              <ArtIcon name="club-small" title="HC" />
            </span>
          </Show>
        </button>
      )}
    </For>
  </fieldset>
);
