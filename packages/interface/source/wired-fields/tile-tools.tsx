import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { TileTool } from './create-tile-painting.ts';
import buttonStyles from './square-button.module.css';
import styles from './tile-field.module.css';

interface TileToolsProps {
  readonly chosenTool: TileTool;
  readonly isLarge: boolean;
  readonly canResize: boolean;
  readonly onChoose: (tool: TileTool) => void;
  readonly onResize: () => void;
}

const TOOLS: readonly { readonly name: TileTool; readonly label: string; readonly sign: string }[] = [
  { name: 'add', label: 'Add tiles', sign: '+' },
  { name: 'remove', label: 'Remove tiles', sign: '−' },
  { name: 'reference', label: 'Move the reference tile', sign: '◇' },
];

export const TileTools = (props: TileToolsProps) => (
  <div class={styles['tools']}>
    <For each={TOOLS}>
      {({ label, name, sign }) => (
        <button
          class={buttonStyles['button']}
          type="button"
          aria-label={label}
          aria-pressed={props.chosenTool === name ? 'true' : 'false'}
          onClick={() => props.onChoose(name)}
        >
          <ArtIcon name={`${name}-tiles`} title={sign} />
        </button>
      )}
    </For>
    <button
      class={buttonStyles['button']}
      type="button"
      aria-label={props.isLarge ? 'Fewer tiles' : 'More tiles'}
      disabled={!props.canResize}
      onClick={() => props.onResize()}
    >
      <ArtIcon name={props.isLarge ? 'fewer-tiles' : 'more-tiles'} title={props.isLarge ? '↙' : '↗'} />
    </button>
  </div>
);
