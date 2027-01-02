import { createMemo } from 'solid-js';
import type { FigurePainter } from '../figure-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import type { ChosenFigure } from './chosen-figure.ts';
import type { Garment } from '../figure-rules.ts';
import styles from './garment-browser.module.css';
import { GarmentCell } from './garment-cell.tsx';
import { GarmentPalettes } from './garment-palettes.tsx';
import type { Tailor } from './tailor.ts';

const CELL_SIZE = 50;
const NO_GARMENT: Garment = {
  id: 0,
  gender: 'U',
  colorCount: 0,
  isClubOnly: false,
  isSold: false,
  starterPlace: undefined,
};

interface GarmentBrowserProps {
  readonly type: string;
  readonly painter: FigurePainter;
  readonly tailor: Tailor;
  readonly chosen: ChosenFigure;
  readonly onChoose: (figure: ChosenFigure) => void;
  readonly onLocked: () => void;
}

export const GarmentBrowser = (props: GarmentBrowserProps) => {
  const gender = createMemo(() => props.chosen.gender);
  const garments = createMemo(() => [
    ...(props.tailor.canOmit(props.type, gender()) ? [NO_GARMENT] : []),
    ...props.tailor.listGarments(props.type, gender()),
  ]);
  const tryOn = ({ id }: Garment): ChosenFigure =>
    id === NO_GARMENT.id
      ? props.tailor.omitGarment(props.chosen, props.type)
      : props.tailor.chooseGarment(props.chosen, props.type, id);
  return (
    <>
      <div class={styles['garments']}>
        <VirtualGrid entries={garments()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
          {(garment) => (
            <GarmentCell
              garment={garment()}
              description={garment().id > 0 ? props.tailor.describeGarment(props.type, tryOn(garment())) : ''}
              canWear={props.tailor.canWear(garment())}
              isSelected={(props.chosen.garmentIds.get(props.type) ?? NO_GARMENT.id) === garment().id}
              loadGarmentImage={props.painter.loadGarmentImage}
              onSelect={() => (props.tailor.canWear(garment()) ? props.onChoose(tryOn(garment())) : props.onLocked())}
            />
          )}
        </VirtualGrid>
      </div>
      <GarmentPalettes
        type={props.type}
        tailor={props.tailor}
        chosen={props.chosen}
        onChoose={(color, position) =>
          props.tailor.canWear(color)
            ? props.onChoose(props.tailor.chooseColor(props.chosen, props.type, { position, colorId: color.id }))
            : props.onLocked()
        }
      />
    </>
  );
};
