import { HIGHEST_FLOOR } from '@volt/world';
import { For, Show } from 'solid-js';
import { NumberField } from '../number-field/number-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import type { BrushKind, FloorBrush } from './floor-brush.ts';
import styles from './floor-editor.module.css';

interface BrushBarProps {
  readonly brush: FloorBrush;
  readonly onChange: (part: Partial<FloorBrush>) => void;
}

const BRUSHES: readonly { readonly kind: BrushKind; readonly title: string }[] = [
  { kind: 'draw', title: 'Draw' },
  { kind: 'raise', title: 'Raise' },
  { kind: 'lower', title: 'Lower' },
  { kind: 'erase', title: 'Erase' },
  { kind: 'door', title: 'Door' },
];

export const BrushBar = (props: BrushBarProps) => (
  <>
    <div class={styles['brushes']}>
      <For each={BRUSHES}>
        {({ kind, title }) => (
          <PushButton isPressed={props.brush.kind === kind} onPress={() => props.onChange({ kind })}>
            {title}
          </PushButton>
        )}
      </For>
    </div>
    <Show when={props.brush.kind === 'draw'}>
      <NumberField
        title="Height to draw"
        value={props.brush.height}
        least={0}
        most={HIGHEST_FLOOR}
        onChange={(height) => props.onChange({ height: Math.trunc(height) })}
      />
    </Show>
  </>
);
