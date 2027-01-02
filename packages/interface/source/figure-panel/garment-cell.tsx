import { createMemo, Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { FigurePainter } from '../figure-controls.ts';
import { paintCanvas } from '../paint-canvas.ts';
import type { Garment } from '../figure-rules.ts';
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

const MissingImage = () => <ArtIcon name="garment-missing" title="" />;

const GarmentImage = (props: GarmentImageProps) => {
  const image = createMemo(() => props.loadGarmentImage(props.description));
  return (
    <Show when={image()} keyed fallback={<MissingImage />}>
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
    <button
      class={styles['cell']}
      type="button"
      title={name()}
      aria-label={name()}
      aria-pressed={props.isSelected ? 'true' : 'false'}
      data-locked={props.canWear ? undefined : ''}
      onClick={() => props.onSelect()}
    >
      <Show when={props.description} fallback={<ArtIcon name="garment-none" title="None" />}>
        <Loading fallback={<MissingImage />}>
          <GarmentImage description={props.description} loadGarmentImage={props.loadGarmentImage} />
        </Loading>
      </Show>
      <Show when={props.garment.isClubOnly}>
        <span class={styles['club']}>
          <ArtIcon name="club-small" title="HC" />
        </span>
      </Show>
      <Show when={props.garment.isSold}>
        <span class={styles['sold']}>
          <ArtIcon name="garment-sold" title="★" />
        </span>
      </Show>
    </button>
  );
};
