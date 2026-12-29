import { createMemo, createSignal } from 'solid-js';
import { FadingNotice, type Notice } from '../fading-notice/fading-notice.tsx';
import type { FigurePainter } from '../figure-controls.ts';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { Well } from '../well/well.tsx';
import type { ChosenFigure } from './chosen-figure.ts';
import type { FigureColor, Garment } from './figure-rules.ts';
import styles from './garment-browser.module.css';
import { GarmentCell } from './garment-cell.tsx';
import { GarmentPalettes } from './garment-palettes.tsx';
import type { Tailor } from './tailor.ts';

const CELL_SIZE = 56;
const NO_GARMENT: Garment = { id: 0, gender: 'U', colorCount: 0, isClubOnly: false, isSold: false };

interface GarmentBrowserProps {
  readonly type: string;
  readonly painter: FigurePainter;
  readonly tailor: Tailor;
  readonly chosen: ChosenFigure;
  readonly onChoose: (figure: ChosenFigure) => void;
}

export const GarmentBrowser = (props: GarmentBrowserProps) => {
  const [notice, setNotice] = createSignal<Notice | undefined>();
  const gender = createMemo(() => props.chosen.gender);
  const garments = createMemo(() => [
    ...(props.tailor.canOmit(props.type, gender()) ? [NO_GARMENT] : []),
    ...props.tailor.listGarments(props.type, gender()),
  ]);
  const tryOn = ({ id }: Garment): ChosenFigure =>
    id === NO_GARMENT.id
      ? props.tailor.omitGarment(props.chosen, props.type)
      : props.tailor.chooseGarment(props.chosen, props.type, id);
  const choose = (choice: Garment | FigureColor, change: () => ChosenFigure): void => {
    if (props.tailor.canWear(choice)) props.onChoose(change());
    else setNotice({ message: 'Only club members can wear this.' });
  };
  return (
    <>
      <div class={styles['garments']}>
        <Well>
          <VirtualGrid entries={garments()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
            {(garment) => (
              <GarmentCell
                garment={garment()}
                description={garment().id > 0 ? props.tailor.describeGarment(props.type, tryOn(garment())) : ''}
                canWear={props.tailor.canWear(garment())}
                isSelected={(props.chosen.garmentIds.get(props.type) ?? NO_GARMENT.id) === garment().id}
                loadGarmentImage={props.painter.loadGarmentImage}
                onSelect={() => choose(garment(), () => tryOn(garment()))}
              />
            )}
          </VirtualGrid>
        </Well>
        <div class={styles['notice']}>
          <FadingNotice notice={notice()} onFade={() => setNotice(undefined)} />
        </div>
      </div>
      <GarmentPalettes
        type={props.type}
        tailor={props.tailor}
        chosen={props.chosen}
        onChoose={(color, position) =>
          choose(color, () => props.tailor.chooseColor(props.chosen, props.type, { position, colorId: color.id }))
        }
      />
    </>
  );
};
