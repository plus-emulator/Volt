import type { CatalogueOffer } from '@volt/world';
import type { OfferDescriber } from '../catalogue-controls.ts';
import { ColorChoice } from '../color-choice/color-choice.tsx';
import { Well } from '../well/well.tsx';
import type { ColoredOffer } from './group-by-shape.ts';
import styles from './offer-browser.module.css';

interface ShapeColorsProps {
  readonly colors: readonly ColoredOffer[];
  readonly offer: CatalogueOffer | undefined;
  readonly describe: OfferDescriber;
  readonly onChoose: (offer: CatalogueOffer) => void;
}

export const ShapeColors = (props: ShapeColorsProps) => (
  <div class={styles['colors']}>
    <Well>
      <ColorChoice
        look="swatch"
        options={props.colors.map(({ hexCode, offer }) => ({ name: props.describe(offer).title, hexCode }))}
        chosenCode={props.colors.find(({ offer }) => offer === props.offer)?.hexCode ?? ''}
        onChoose={(chosenCode) => {
          const chosen = props.colors.find(({ hexCode }) => hexCode === chosenCode);
          if (chosen) props.onChoose(chosen.offer);
        }}
      />
    </Well>
  </div>
);
