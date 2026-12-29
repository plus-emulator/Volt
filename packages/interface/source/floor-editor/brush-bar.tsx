import { HIGHEST_FLOOR } from '@volt/world';
import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { SliderField } from '../slider-field/slider-field.tsx';
import type { BrushKind, FloorBrush } from './floor-brush.ts';
import styles from './floor-editor.module.css';

interface BrushBarProps {
  readonly brush: FloorBrush;
  readonly onChange: (part: Partial<FloorBrush>) => void;
}

const BRUSHES: readonly { readonly kind: BrushKind; readonly title: string }[] = [
  { kind: 'draw', title: 'Draw' },
  { kind: 'erase', title: 'Erase' },
  { kind: 'raise', title: 'Raise' },
  { kind: 'lower', title: 'Lower' },
  { kind: 'door', title: 'Door' },
];

export const BrushBar = (props: BrushBarProps) => (
  <>
    <div class={styles['brushes']}>
      <For each={BRUSHES}>
        {({ kind, title }) => (
          <PushButton label={title} isPressed={props.brush.kind === kind} onPress={() => props.onChange({ kind })}>
            <ArtIcon name={`brush-${kind}`} title={title} />
          </PushButton>
        )}
      </For>
    </div>
    <Show when={props.brush.kind === 'draw'}>
      <SliderField
        title="Height to draw"
        value={props.brush.height}
        most={HIGHEST_FLOOR}
        exactStep={1}
        onChange={(height) => props.onChange({ height: Math.trunc(height) })}
      />
    </Show>
  </>
);
