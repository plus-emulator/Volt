import type { OwnedFurniture } from '@volt/world';
import { type Accessor, createEffect, createMemo, createSignal, Repeat, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ClosedNotice } from './closed-notice.tsx';
import type { Recycling } from './create-recycling.ts';
import { SwingingPointer } from './swinging-pointer.tsx';
import styles from './recycler-widget.module.css';

interface RecyclerWidgetProps {
  readonly controls: Pick<HotelControls, 'building' | 'recycler'>;
  readonly recycling: Recycling;
  readonly secondsToWait: number;
  readonly isClosed: boolean;
  readonly canRecycle: boolean;
  readonly onAdd: () => void;
}

const Container = (props: { readonly name: string }) => (
  <span class={styles['container']} data-name={props.name}>
    <ArtIcon name="recycler-container-left" title="" />
    <ArtIcon name="recycler-container-slice" title="" />
    <ArtIcon name="recycler-container-right" title="" />
  </span>
);

const Slot = (props: { readonly furniture: OwnedFurniture; readonly controls: Pick<HotelControls, 'building'> }) => {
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

interface SlotsProps extends Pick<RecyclerWidgetProps, 'recycling' | 'onAdd'> {
  readonly controls: Pick<HotelControls, 'building' | 'recycler'>;
}

const Slots = (props: SlotsProps) => {
  const readText = useWindowTexts();
  const { building } = props.controls;
  const { settings } = props.controls.recycler;
  const hasDropped = (position: number): boolean => {
    const carrying = building.carrying();
    if (!carrying) return false;
    if (carrying.isPlaced) props.recycling.refuse('catalog.alert.recycler.inventory');
    else if (carrying.owned) props.recycling.choose([carrying.owned], position);
    building.stopCarrying();
    return true;
  };
  const press = (position: number): void => {
    if (hasDropped(position)) return;
    if (props.recycling.chosen()[position]) props.recycling.putBack(position);
    else props.onAdd();
  };
  return (
    <>
      <Container name="slots" />
      <div class={styles['slots']}>
        <Repeat count={settings.slotCount}>
          {(position) => (
            <span class={styles['slot']}>
              <ArtIcon name="recycler-slot" title="" />
              <button
                type="button"
                class={styles['take']}
                aria-label={
                  props.recycling.chosen()[position] ? undefined : readText('navigator.roomsettings.roomfilter.addword')
                }
                disabled={props.recycling.isSpinning()}
                onClick={() => press(position)}
                onPointerUp={({ currentTarget }) => {
                  if (!currentTarget.matches(':active')) hasDropped(position);
                }}
              >
                <Show when={props.recycling.chosen()[position]}>
                  {(furniture) => <Slot furniture={furniture()} controls={props.controls} />}
                </Show>
              </button>
            </span>
          )}
        </Repeat>
      </div>
    </>
  );
};

const Indicator = (props: { readonly recycling: Recycling }) => {
  const readText = useWindowTexts();
  return (
    <>
      <Container name="indicator" />
      <span class={styles['indicator']}>
        <ArtIcon name="recycler-indicator" title="" />
        <SwingingPointer swings={props.recycling.plan()?.swings} />
        <ArtIcon name="recycler-pointer-base" title="" />
      </span>
      <Show when={props.recycling.isSpinning()}>
        <button type="button" class={styles['abort']} onClick={props.recycling.abort}>
          {readText('catalog.recycler.button.abort')}
        </button>
      </Show>
    </>
  );
};

const followSpinFocus = (widget: Accessor<HTMLElement | undefined>, isSpinning: Accessor<boolean>): void => {
  let isShownSpinning = false;
  createEffect(isSpinning, (isNowSpinning) => {
    if (isNowSpinning === isShownSpinning) return;
    isShownSpinning = isNowSpinning;
    const target = widget()?.querySelector<HTMLButtonElement>(
      isNowSpinning ? `.${styles['abort']}` : `.${styles['recycle']} > button`,
    );
    if (document.activeElement === document.body || widget()?.contains(document.activeElement)) target?.focus();
  });
};

export const RecyclerWidget = (props: RecyclerWidgetProps) => {
  const readText = useWindowTexts();
  const [widget, setWidget] = createSignal<HTMLElement>();
  followSpinFocus(widget, props.recycling.isSpinning);
  const describeSpin = () => (props.recycling.plan()?.isWild ? 'wild' : '');
  const caption = () =>
    props.secondsToWait > 0
      ? readText('catalog.recycler.button.wait', { s: props.secondsToWait })
      : readText('catalog.recycler.button.recycle');
  return (
    <div
      ref={setWidget}
      class={styles['widget']}
      data-is-spinning={props.recycling.isSpinning() ? describeSpin() : undefined}
    >
      <Show when={props.recycling.price.points > 0}>
        <strong class={styles['cost']}>
          {props.recycling.price.points}
          <ArtIcon name="reward-duckets" title="duckets" />
        </strong>
      </Show>
      <span class={styles['recycle']}>
        <PushButton
          isMainAction
          isDisabled={!props.canRecycle || props.recycling.isSpinning()}
          onPress={props.recycling.spin}
        >
          {caption()}
        </PushButton>
      </span>
      <Slots controls={props.controls} recycling={props.recycling} onAdd={props.onAdd} />
      <Indicator recycling={props.recycling} />
      <Show when={props.isClosed}>
        <ClosedNotice />
      </Show>
    </div>
  );
};
