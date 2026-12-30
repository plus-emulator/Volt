import { HIGHEST_FLOOR } from '@volt/world';
import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { colorFloorHeight } from './floor-colors.ts';
import type { BrushKind, FloorBrush } from './floor-brush.ts';
import styles from './floor-editor.module.css';
import { useWindowTexts } from '../window-texts.tsx';

interface BrushBarProps {
  readonly brush: FloorBrush;
  readonly onChange: (part: Partial<FloorBrush>) => void;
}

const BRUSHES: readonly { readonly kind: BrushKind; readonly title: string }[] = [
  { kind: 'draw', title: 'Add tiles' },
  { kind: 'erase', title: 'Remove tiles' },
  { kind: 'raise', title: 'Raise tiles' },
  { kind: 'lower', title: 'Sink tiles' },
  { kind: 'door', title: 'Set the door' },
];
const HEIGHT_COLORS = Array.from({ length: HIGHEST_FLOOR + 1 }, (_height, height) => colorFloorHeight(height));
const COLOR_MAP = `linear-gradient(to right, ${HEIGHT_COLORS.map(
  (color, height) =>
    `${color} ${(100 * height) / HEIGHT_COLORS.length}% ${(100 * (height + 1)) / HEIGHT_COLORS.length}%`,
).join(', ')})`;

export const BrushBar = (props: BrushBarProps) => {
  const text = useWindowTexts();
  return (
    <div class={styles['controls']}>
      <span>{text('floor.plan.editor.draw.mode')}</span>
      <div class={styles['brushes']}>
        <For each={BRUSHES}>
          {({ kind, title }) => (
            <button
              class={styles['brush']}
              type="button"
              title={title}
              aria-pressed={props.brush.kind === kind ? 'true' : 'false'}
              onClick={() => props.onChange({ kind })}
            >
              <ArtIcon name={`brush-${kind}`} title={title} />
            </button>
          )}
        </For>
      </div>
      <label class={styles['height']}>
        {text('floor.plan.editor.tile.height')}
        <input
          class={styles['colors']}
          type="range"
          min="0"
          max={HIGHEST_FLOOR}
          step="1"
          value={props.brush.height}
          style={{ background: COLOR_MAP }}
          onInput={(event) => props.onChange({ height: event.currentTarget.valueAsNumber })}
        />
      </label>
    </div>
  );
};
