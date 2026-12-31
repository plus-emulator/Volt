import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { BrushKind, FloorBrush } from './floor-brush.ts';
import { colorFloorHeight, HEIGHT_STEPS } from './floor-colors.ts';
import styles from './floor-editor.module.css';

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
const HEIGHT_COLORS = Array.from({ length: HEIGHT_STEPS }, (_height, height) => colorFloorHeight(height));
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
            <LookButton
              look="thick"
              label={title}
              isPressed={props.brush.kind === kind}
              onPress={() => props.onChange({ kind })}
            >
              <ArtIcon name={`brush-${kind}`} title="" />
            </LookButton>
          )}
        </For>
      </div>
      <label class={styles['height']}>
        {text('floor.plan.editor.tile.height')}
        <input
          class={styles['slider']}
          type="range"
          min="0"
          max={HEIGHT_STEPS - 1}
          step="1"
          value={props.brush.height}
          style={{ '--slider-line': COLOR_MAP }}
          onInput={(event) => props.onChange({ height: event.currentTarget.valueAsNumber })}
        />
      </label>
    </div>
  );
};
