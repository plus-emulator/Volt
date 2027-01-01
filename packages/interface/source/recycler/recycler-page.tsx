import { createEffect, createSignal, onSettled, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { FurnitureBrowser } from '../inventory-panel/furniture-browser.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createRecycling, type Recycling } from './create-recycling.ts';
import { followRest } from './follow-rest.ts';
import styles from './recycler-page.module.css';
import { RecyclerWidget } from './recycler-widget.tsx';

interface RecyclerPageProps {
  readonly controls: Pick<HotelControls, 'building' | 'links' | 'purse' | 'recycler' | 'room' | 'trade'>;
}

const RecyclerMachine = () => {
  loadPanelArt('recycler', 'reward-pictures');
  return (
    <span class={styles['machine']}>
      <ArtIcon name="recycler-title" title="" />
      <ArtIcon name="recycler-machine" title="" />
    </span>
  );
};

interface RecyclableBrowserProps {
  readonly building: BuildingControls;
  readonly recycling: Recycling;
}

const RecyclableBrowser = (props: RecyclableBrowserProps) => {
  const readText = useWindowTexts();
  return (
    <FurnitureBrowser
      building={props.building}
      canShow={({ canRecycle = false, id }) => canRecycle && !props.recycling.chosenIds().has(id)}
      onChoose={({ furniture }) => props.recycling.choose(furniture)}
    >
      {(stack) => (
        <PushButton onPress={() => props.recycling.choose(stack().furniture)}>
          {readText('navigator.roomsettings.roomfilter.addword')}
        </PushButton>
      )}
    </FurnitureBrowser>
  );
};

export const RecyclerPage = (props: RecyclerPageProps) => {
  const { building, room } = props.controls;
  const { commands, settings } = props.controls.recycler;
  const recycling = createRecycling(props.controls);
  const { choose, chosenIds, confirmation } = recycling;
  const isInRoom = followSource(room, ({ visit }) => visit.phase === 'inside');
  const rest = followRest(props.controls.recycler);
  const [isAdding, setIsAdding] = createSignal(false);
  const isFull = () => chosenIds().size === settings.slotCount;
  onSettled(commands.requestStatus);
  createEffect(
    () => rest.status() === 'open' || rest.status() === 'resting',
    (isRunning) => (isRunning ? building.giveFurnitureTo({ takenIds: chosenIds, take: choose }) : undefined),
  );
  createEffect(
    () => rest.status() === 'open' && !isInRoom(),
    (isOutside) => {
      if (isOutside) recycling.refuse('recycler.alert.privateroom');
    },
  );
  return (
    <div class={styles['recycler']}>
      <div class={styles['stage']}>
        <Show when={isAdding() && !isFull()} fallback={<RecyclerMachine />}>
          <RecyclableBrowser building={building} recycling={recycling} />
        </Show>
      </div>
      <RecyclerWidget
        controls={props.controls}
        recycling={recycling}
        secondsToWait={rest.secondsLeft()}
        onAdd={() => setIsAdding((isShown) => !isShown)}
        isClosed={rest.status() === 'closed'}
        canRecycle={isFull() && isInRoom() && rest.status() === 'open' && confirmation.stage() === 'choosing'}
      />
      <Show when={confirmation.notice()}>
        {(notice) => <PlainAlert text={notice()} onClose={confirmation.cancel} />}
      </Show>
      <ShortageCard purchase={recycling.shortage} links={props.controls.links} />
    </div>
  );
};
