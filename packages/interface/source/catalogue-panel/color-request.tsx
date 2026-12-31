import type { CatalogueProduct } from '@volt/world';
import { splitColor } from '@volt/world';
import { createMemo, createSignal, Loading } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { Well } from '../well/well.tsx';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import styles from './offer-browser.module.css';

interface ColorRequestProps {
  readonly product: CatalogueProduct;
  readonly controls: CatalogueControls;
  readonly onChange: (color: string) => void;
}

export const ColorRequest = (props: ColorRequestProps) => {
  const palette = createMemo(() => props.controls.loadRecolorPalette(props.product.typeId));
  const [chosenCode, setChosenCode] = createSignal('');
  const choose = (hexCode: string): void => {
    const { blue, green, red } = splitColor(Number.parseInt(hexCode, 16));
    setChosenCode(hexCode);
    props.onChange([red, green, blue].join());
  };
  return (
    <div class={styles['colors']} data-all>
      <Well>
        <Loading>
          <ColorChoice
            options={palette().map((hexCode) => ({ hexCode, name: `#${hexCode}` }))}
            chosenCode={chosenCode()}
            onChoose={choose}
          />
        </Loading>
      </Well>
    </div>
  );
};
