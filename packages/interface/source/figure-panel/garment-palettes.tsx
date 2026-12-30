import { createMemo, For } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import type { ChosenFigure } from './chosen-figure.ts';
import { ColorPalette } from './color-palette.tsx';
import type { FigureColor } from './figure-rules.ts';
import styles from './garment-palettes.module.css';
import type { Tailor } from './tailor.ts';

const PALETTE_KEYS = ['avatareditor.palette.1', 'avatareditor.palette.2'] as const;

interface GarmentPalettesProps {
  readonly type: string;
  readonly tailor: Tailor;
  readonly chosen: ChosenFigure;
  readonly onChoose: (color: FigureColor, position: number) => void;
}

export const GarmentPalettes = (props: GarmentPalettesProps) => {
  const readText = useWindowTexts();
  const colorCount = createMemo(() => props.tailor.countColors(props.type, props.chosen));
  return (
    <div class={styles['palettes']}>
      <For each={PALETTE_KEYS.slice(0, colorCount())}>
        {(paletteKey, position) => (
          <ColorPalette
            title={readText(paletteKey)}
            colors={props.tailor.listColors(props.type)}
            chosenId={props.chosen.colorIds.get(props.type)?.[position()]}
            canWear={(color) => props.tailor.canWear(color)}
            onChoose={(color) => props.onChoose(color, position())}
          />
        )}
      </For>
    </div>
  );
};
