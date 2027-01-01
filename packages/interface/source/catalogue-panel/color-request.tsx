import type { CatalogueProduct } from '@volt/world';
import { splitColor } from '@volt/world';
import { createEffect, createMemo, createSignal, Loading } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { Well } from '../well/well.tsx';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './offer-browser.module.css';

interface ColorRequestProps {
  readonly product: CatalogueProduct;
  readonly controls: Pick<HotelControls, 'contents'>;
  readonly onChange: (color: string) => void;
}

const writeColor = (hexCode: string): string => {
  if (hexCode === '') return '';
  const { blue, green, red } = splitColor(Number.parseInt(hexCode, 16));
  return [red, green, blue].join();
};

export const ColorRequest = (props: ColorRequestProps) => {
  const readText = useWindowTexts();
  const typeId = createMemo(() => props.product.typeId);
  const palette = createMemo(() => props.controls.contents.loadRecolorPalette(typeId()));
  const [chosenCode, setChosenCode] = createSignal<string>((previous = '') =>
    palette().includes(previous) ? previous : (palette()[0] ?? ''),
  );
  createEffect(chosenCode, (hexCode) => props.onChange(writeColor(hexCode)));
  return (
    <>
      <span class={styles['palette']}>{readText('catalog.recolorable.palette')}</span>
      <div class={styles['colors']} data-all>
        <Well>
          <Loading>
            <ColorChoice
              look="swatch"
              options={palette().map((hexCode) => ({ hexCode, name: `#${hexCode}` }))}
              chosenCode={chosenCode()}
              onChoose={setChosenCode}
            />
          </Loading>
        </Well>
      </div>
    </>
  );
};
