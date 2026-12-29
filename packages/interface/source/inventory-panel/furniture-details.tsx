import { type Element as SolidElement, Show } from 'solid-js';
import type { FurnitureDescriber } from '../building-controls.ts';
import { describePlantRarity } from '../describe-plant-rarity.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { ProductStage } from '../product-stage/product-stage.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { StackDetails } from './stack-details.tsx';
import { StackMarks } from './stack-marks.tsx';

interface FurnitureDetailsProps {
  readonly stack: FurnitureStack;
  readonly describe: FurnitureDescriber;
  readonly openPreview: ProductPreviewOpener | undefined;
  readonly children: SolidElement;
}

const IS_COARSE = matchMedia('(pointer: coarse)').matches;

const describeSeed = (seedRarity: number | undefined): string =>
  seedRarity === undefined ? '' : `Rarity: ${describePlantRarity(seedRarity)}`;

export const FurnitureDetails = (props: FurnitureDetailsProps) => (
  <StackDetails
    title={props.describe(props.stack.top).title}
    text={describeSeed(props.stack.top.seedRarity)}
    picture={
      <Show
        when={!IS_COARSE && props.openPreview}
        fallback={<img src={props.describe(props.stack.top).iconUrl} alt="" decoding="async" />}
      >
        {(openPreview) => (
          <ProductStage
            product={{ ...props.stack.top, variant: props.stack.top.state }}
            groupLook={props.stack.top.groupLook}
            openPreview={openPreview()}
          />
        )}
      </Show>
    }
    marks={<StackMarks stack={props.stack} />}
  >
    {props.children}
  </StackDetails>
);
