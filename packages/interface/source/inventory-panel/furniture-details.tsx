import { createMemo, type Element as SolidElement, Loading, Show } from 'solid-js';
import type { BuildingControls, FurnitureDescriber } from '../building-controls.ts';
import { describePlantRarity } from '../describe-plant-rarity.ts';
import { PlateNumber } from '../furniture-card/limited-plate.tsx';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { ProductStage } from '../product-stage/product-stage.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import styles from './furniture-details.module.css';
import { StackDetails } from './stack-details.tsx';
import { StackMarks } from './stack-marks.tsx';

interface FurnitureDetailsProps {
  readonly stack: FurnitureStack;
  readonly describe: FurnitureDescriber;
  readonly loadDescriptions: BuildingControls['loadDescriptions'];
  readonly openPreview: ProductPreviewOpener | undefined;
  readonly children: SolidElement;
}

const IS_COARSE = matchMedia('(pointer: coarse)').matches;

const describeSeed = (rarity: number): string => `Rarity: ${describePlantRarity(rarity)}`;

const DescriptionText = (props: Pick<FurnitureDetailsProps, 'loadDescriptions' | 'stack'>) => {
  const findDescription = createMemo(() => props.loadDescriptions());
  return (
    <>
      {findDescription()(props.stack.top)}
      <Show when={props.stack.top.seedRarity !== undefined}>
        <br />
        {describeSeed(props.stack.top.seedRarity ?? 0)}
      </Show>
    </>
  );
};

export const FurnitureDetails = (props: FurnitureDetailsProps) => (
  <StackDetails
    title={props.describe(props.stack.top).title}
    text={
      <Loading>
        <DescriptionText loadDescriptions={props.loadDescriptions} stack={props.stack} />
      </Loading>
    }
    picture={
      <>
        <Show
          when={!IS_COARSE && props.openPreview}
          fallback={<img src={props.describe(props.stack.top).iconUrl} alt="" decoding="async" />}
        >
          {(openPreview) => (
            <ProductStage
              product={{ ...props.stack.top, variant: props.stack.top.state }}
              groupLook={props.stack.top.groupLook}
              canTurn={false}
              openPreview={openPreview()}
            />
          )}
        </Show>
        <Show when={props.stack.top.limitedEdition}>
          {(edition) => (
            <span
              class={styles['plate']}
              title={`Limited edition: ${edition().serialNumber} of ${edition().seriesSize}`}
            >
              <PlateNumber value={edition().serialNumber} />
              <PlateNumber value={edition().seriesSize} />
            </span>
          )}
        </Show>
      </>
    }
    marks={<StackMarks stack={props.stack} />}
  >
    {props.children}
  </StackDetails>
);
