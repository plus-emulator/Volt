import { createMemo, Loading, Show } from 'solid-js';
import type { FigurePainter } from '../figure-controls.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { paintCanvas } from '../paint-canvas.ts';
import type { Garment } from './figure-rules.ts';
import styles from './garment-cell.module.css';

interface GarmentImageProps {
  readonly description: string;
  readonly loadGarmentImage: FigurePainter['loadGarmentImage'];
}

interface GarmentCellProps extends GarmentImageProps {
  readonly garment: Garment;
  readonly canWear: boolean;
  readonly isSelected: boolean;
  readonly onSelect: () => void;
}

const GarmentImage = (props: GarmentImageProps) => {
  const image = createMemo(() => props.loadGarmentImage(props.description));
  return (
    <Show when={image()} keyed>
      {(shown) => <canvas ref={(canvas) => paintCanvas(canvas, shown)} class={styles['image']} />}
    </Show>
  );
};

const nameGarment = ({ id, isClubOnly, isSold }: Garment): string => {
  if (id === 0) return 'None';
  if (isClubOnly) return `Number ${id}, for club members`;
  return isSold ? `Number ${id}, bought by you` : `Number ${id}`;
};

export const GarmentCell = (props: GarmentCellProps) => {
  const name = createMemo(() => nameGarment(props.garment));
  return (
    <IconCell title={name()} label={name()} isSelected={props.isSelected} onSelect={props.onSelect}>
      <Show when={props.description} fallback={<span class={styles['none']}>None</span>}>
        <span class={styles['frame']} data-locked={props.canWear ? undefined : ''}>
          <Loading>
            <GarmentImage description={props.description} loadGarmentImage={props.loadGarmentImage} />
          </Loading>
        </span>
      </Show>
      <Show when={props.garment.isClubOnly || props.garment.isSold}>
        <span class={styles['mark']}>
          {props.garment.isClubOnly && 'HC'}
          {props.garment.isSold && '★'}
        </span>
      </Show>
    </IconCell>
  );
};
