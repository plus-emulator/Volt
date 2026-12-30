import type { OwnedFurniture } from '@volt/world';
import { createMemo, Repeat, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { Recycling } from './create-recycling.ts';
import styles from './recycler-widget.module.css';

interface RecyclerWidgetProps {
  readonly controls: CatalogueControls;
  readonly recycling: Recycling;
  readonly secondsToWait: number;
  readonly canRecycle: boolean;
}

const Container = (props: { readonly name: string }) => (
  <span class={styles['container']} data-name={props.name}>
    <ArtIcon name="recycler-container-left" title="" />
    <ArtIcon name="recycler-container-slice" title="" />
    <ArtIcon name="recycler-container-right" title="" />
  </span>
);

const Slot = (props: { readonly furniture: OwnedFurniture; readonly controls: CatalogueControls['recycling'] }) => {
  const describer = createMemo(() => props.controls.building.loadDescriber());
  return (
    <img
      class={styles['furniture']}
      src={describer()(props.furniture).iconUrl}
      alt={describer()(props.furniture).title}
      title={describer()(props.furniture).title}
    />
  );
};

export const RecyclerWidget = (props: RecyclerWidgetProps) => {
  const readText = useWindowTexts();
  const caption = () =>
    props.secondsToWait > 0
      ? readText('catalog.recycler.button.wait', { s: props.secondsToWait })
      : readText('catalog.recycler.button.recycle');
  return (
    <div class={styles['widget']}>
      <strong class={styles['cost']}>
        <PriceTag price={props.recycling.price} locateImage={props.controls.locateImage} />
      </strong>
      <span class={styles['recycle']}>
        <PushButton isMainAction isDisabled={!props.canRecycle} onPress={props.recycling.ask}>
          {caption()}
        </PushButton>
      </span>
      <Container name="slots" />
      <div class={styles['slots']}>
        <Repeat count={props.controls.recycling.settings.slotCount}>
          {(position) => (
            <span class={styles['slot']}>
              <ArtIcon name="recycler-slot" title="" />
              <Show when={props.recycling.chosen()[position]}>
                {(furniture) => (
                  <button type="button" class={styles['take']} onClick={() => props.recycling.putBack(furniture().id)}>
                    <Slot furniture={furniture()} controls={props.controls.recycling} />
                  </button>
                )}
              </Show>
            </span>
          )}
        </Repeat>
      </div>
      <Container name="indicator" />
      <span class={styles['indicator']}>
        <ArtIcon name="recycler-indicator" title="" />
        <ArtIcon name="recycler-pointer-base" title="" />
        <ArtIcon name="recycler-pointer-arrow" title="" />
      </span>
    </div>
  );
};
