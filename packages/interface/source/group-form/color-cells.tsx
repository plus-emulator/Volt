import type { GroupColor } from '@volt/world';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import styles from './color-cells.module.css';
import { findColor } from './group-colors.ts';

interface ColorCellsProps {
  readonly colors: readonly GroupColor[];
  readonly chosenId: number;
  readonly class: string | undefined;
  readonly onChoose: (colorId: number) => void;
}

export const ColorCells = (props: ColorCellsProps) => (
  <div class={[styles['cells'], props.class]}>
    <ColorChoice
      options={props.colors.map(({ hexCode, id }) => ({ id: String(id), hexCode, name: `#${hexCode}` }))}
      chosenCode={String(findColor(props.colors, props.chosenId)?.id)}
      onChoose={(id) => props.onChoose(Number(id))}
    />
  </div>
);
