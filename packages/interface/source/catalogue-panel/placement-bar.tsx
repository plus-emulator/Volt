import type { CatalogueOffer, Room } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { WarehouseControls } from '../catalogue-controls.ts';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { findRoomRefusal, isFull, type PlacementRefusal } from './find-placement-refusal.ts';
import styles from './placement-bar.module.css';

interface PlacementBarProps {
  readonly offer: CatalogueOffer | undefined;
  readonly controls: WarehouseControls;
  readonly room: Room;
}

const REFUSALS = {
  outside: 'builder.placement_widget.error.not_in_room',
  refused: 'builder.placement_widget.error.not_group_admin',
  full: 'builder.placement_widget.error.limit_reached',
} as const satisfies Record<PlacementRefusal, string>;

export const PlacementBar = (props: PlacementBarProps) => {
  const readText = useWindowTexts();
  const { isChoosing, take, warehouse } = props.controls;
  const roomRefusal = followSource(props.room, findRoomRefusal);
  const hasReachedLimit = followSource(warehouse, isFull);
  const refusal = (): PlacementRefusal | undefined => {
    if (!props.offer || isChoosing()) return undefined;
    return hasReachedLimit() ? 'full' : roomRefusal();
  };
  const canTake = () => props.offer !== undefined && refusal() === undefined;
  const takeOffer = (isPlacedOnce: boolean) => (): void => {
    if (props.offer) take(props.offer, isPlacedOnce);
  };
  loadPanelArt('shop');
  return (
    <div class={styles['bar']}>
      <Show when={refusal()} fallback={<span class={styles['hint']}>{readText('builder.placement_widget.hint')}</span>}>
        {(reason) => (
          <output class={styles['refusal']}>
            <ArtIcon name={`placement-${reason()}`} title="" />
            {readText(REFUSALS[reason()])}
          </output>
        )}
      </Show>
      <div class={styles['buttons']}>
        <LookButton look="thick" isDisabled={!canTake()} onPress={takeOffer(true)}>
          {readText('builder.placement_widget.place_one')}
        </LookButton>
        <LookButton look="thick" isDisabled={!canTake() || isChoosing()} onPress={takeOffer(false)}>
          {readText('builder.placement_widget.place_many')}
        </LookButton>
      </div>
    </div>
  );
};
