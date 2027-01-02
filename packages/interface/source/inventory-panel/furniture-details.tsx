import type { Song } from '@volt/world';
import { createMemo, type Element as SolidElement, Loading, Show } from 'solid-js';
import type { BuildingControls, FurnitureDescriber } from '../building-controls.ts';
import { GrabRegion } from './grab-region.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import { LimitedPlaque } from '../limited-plaque/limited-plaque.tsx';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { RarityPlate } from '../rarity-plate/rarity-plate.tsx';
import { ProductStage } from '../product-stage/product-stage.tsx';
import { RentalTime } from '../rental/rental-time.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { DECORATION_TEXTS } from './decoration-texts.ts';
import styles from './furniture-details.module.css';
import { StackDetails } from './stack-details.tsx';
import { StackMarks } from './stack-marks.tsx';

interface FurnitureDetailsProps {
  readonly stack: FurnitureStack;
  readonly describe: FurnitureDescriber;
  readonly loadDescriptions: BuildingControls['loadDescriptions'];
  readonly openPreview: ProductPreviewOpener | undefined;
  readonly song: Song | undefined;
  readonly onPlace?: ((stack: FurnitureStack) => void) | undefined;
  readonly onPull?: ((stack: FurnitureStack) => void) | undefined;
  readonly children: SolidElement;
}

const DescriptionText = (props: Pick<FurnitureDetailsProps, 'loadDescriptions' | 'stack'>) => {
  const readText = useWindowTexts();
  const findDescription = createMemo(() => props.loadDescriptions());
  const description = (): string => {
    const texts = DECORATION_TEXTS.get(props.stack.top.category);
    return texts ? readText(texts.text) : findDescription()(props.stack.top);
  };
  return (
    <>
      {description()}
      <Show when={props.stack.top.seedRarity !== undefined}>
        <br />
        {readText('inventory.rarity', { rarity: props.stack.top.seedRarity ?? 0 })}
      </Show>
      <Show when={props.stack.top.rental}>
        {(rental) => (
          <>
            <br />
            <RentalTime rental={rental()} place="inventory" />
          </>
        )}
      </Show>
    </>
  );
};

const PlacingRegion = (props: Pick<FurnitureDetailsProps, 'onPlace' | 'onPull' | 'stack'>) => {
  const readText = useWindowTexts();
  return (
    <Show when={!IS_TOUCH && props.onPlace}>
      <GrabRegion
        title={readText('inventory.furni.placetoroom')}
        onPress={() => props.onPlace?.(props.stack)}
        onPull={() => props.onPull?.(props.stack)}
      />
    </Show>
  );
};

export const FurnitureDetails = (props: FurnitureDetailsProps) => (
  <StackDetails
    title={props.song?.title ?? props.describe(props.stack.top).title}
    text={
      <Loading>
        <Show
          when={props.song}
          fallback={<DescriptionText loadDescriptions={props.loadDescriptions} stack={props.stack} />}
        >
          {(song) => song().creator}
        </Show>
      </Loading>
    }
    picture={
      <>
        <Show
          when={!IS_TOUCH && props.openPreview}
          fallback={<img src={props.describe(props.stack.top).iconUrl} alt="" decoding="async" />}
        >
          {(openPreview) => (
            <ProductStage
              product={{ ...props.stack.top, variant: props.stack.top.state }}
              groupLook={props.stack.top.groupLook}
              canTurn={false}
              isWithoutWalls
              openPreview={openPreview()}
            />
          )}
        </Show>
        <Show when={props.stack.top.limitedEdition}>
          {(edition) => (
            <span class={styles['plaque']}>
              <LimitedPlaque edition={edition()} />
            </span>
          )}
        </Show>
        <Show when={props.stack.top.seedRarity !== undefined}>
          <span class={styles['rarity']}>
            <RarityPlate level={props.stack.top.seedRarity ?? 0} />
          </span>
        </Show>
        <PlacingRegion {...props} />
      </>
    }
    marks={<StackMarks stack={props.stack} />}
  >
    {props.children}
  </StackDetails>
);
