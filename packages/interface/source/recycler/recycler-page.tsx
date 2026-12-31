import { createMemo, onSettled } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { FurnitureBrowser } from '../inventory-panel/furniture-browser.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { createRecycling } from './create-recycling.ts';
import { followRest } from './follow-rest.ts';
import styles from './recycler-page.module.css';
import { RecyclerWidget } from './recycler-widget.tsx';

interface RecyclerPageProps {
  readonly controls: CatalogueControls;
}

const RecyclerMachine = () => {
  loadPanelArt('recycler');
  return (
    <span class={styles['machine']}>
      <ArtIcon name="recycler-title" title="" />
      <ArtIcon name="recycler-machine" title="" />
    </span>
  );
};

export const RecyclerPage = (props: RecyclerPageProps) => {
  const { building, commands, settings } = props.controls.recycling;
  const recycling = createRecycling(props.controls);
  const { chosen, confirmation } = recycling;
  const chosenIds = createMemo(() => new Set(chosen().map(({ id }) => id)));
  const rest = followRest(props.controls.recycling);
  const isFull = () => chosen().length === settings.slotCount;
  onSettled(commands.requestStatus);
  return (
    <div class={styles['recycler']}>
      <RecyclerMachine />
      <RecyclerWidget
        controls={props.controls}
        recycling={recycling}
        secondsToWait={rest.secondsLeft()}
        canRecycle={isFull() && rest.status() === 'open' && confirmation.stage() === 'choosing'}
      />
      <output>
        {[confirmation.notice(), rest.status() === 'closed' && 'The recycler is closed.'].filter(Boolean).join(' ')}
      </output>
      <FurnitureBrowser
        building={building}
        canShow={({ canRecycle = false, id }) => canRecycle && !chosenIds().has(id)}
        onChoose={recycling.choose}
      >
        {(stack) => (
          <PushButton isDisabled={isFull()} onPress={() => recycling.choose(stack())}>
            Add
          </PushButton>
        )}
      </FurnitureBrowser>
    </div>
  );
};
