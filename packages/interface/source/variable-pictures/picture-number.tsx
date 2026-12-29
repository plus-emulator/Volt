import type { ShownPicture } from '@volt/world';
import { For } from 'solid-js';
import { findPictureColor } from './picture-look.ts';
import styles from './variable-pictures.module.css';

interface PictureNumberProps {
  readonly shown: ShownPicture;
  readonly locateArt: (name: string) => string;
}

interface DigitDesign {
  readonly width: number;
  readonly widthOfOne: number;
}

const FREEZE: DigitDesign = { width: 16, widthOfOne: 13 };
const DESIGNS: ReadonlyMap<string, DigitDesign> = new Map([
  ['blocky', { width: 13, widthOfOne: 9 }],
  ['shalimar', { width: 17, widthOfOne: 17 }],
]);
const DIGITS = '0123456789-';
const FREEZE_COLORS = ['#df291e', '#36b24a', '#3b7de3', '#ffd83d', '#d8d8d8'];
const FREEZE_ROW_HEIGHT = 22;

const placeDigit = (digit: string, { width, widthOfOne }: DigitDesign) => {
  const position = DIGITS.indexOf(digit);
  const start = position * (width + 1) - (position > 1 ? width - widthOfOne : 0);
  return { '--digit-start': start, '--digit-width': digit === '1' ? widthOfOne : width };
};

export const PictureNumber = (props: PictureNumberProps) => {
  const designName = () => props.shown.picture.options.get('design') ?? 'freeze_style';
  const design = () => DESIGNS.get(designName());
  const locateLayer = (layer: string): string => `url(${props.locateArt(`number_${designName()}_${layer}`)})`;
  const row = () => Math.max(0, FREEZE_COLORS.indexOf(findPictureColor(props.shown))) * FREEZE_ROW_HEIGHT;
  return (
    <div
      class={[styles['number'], design() ? styles['painted'] : styles['freeze']]}
      style={{
        '--art': locateLayer('numbers'),
        '--digit-row': row(),
        ...(design() && { '--shine': locateLayer('lighting'), '--shade': locateLayer('darkening') }),
      }}
    >
      <For each={String(props.shown.value).split('')} keyed={false}>
        {(digit) => <span class={styles['digit']} style={placeDigit(digit(), design() ?? FREEZE)} />}
      </For>
    </div>
  );
};
