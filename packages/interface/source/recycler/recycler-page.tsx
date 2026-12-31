import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ShortageCard } from '../catalogue-panel/shortage-card.tsx';
import { FurnitureBrowser } from '../inventory-panel/furniture-browser.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { createRecycling } from './create-recycling.ts';
import { followRest } from './follow-rest.ts';
import styles from './recycler-page.module.css';
import { RecyclerWidget } from './recycler-widget.tsx';

interface RecyclerPageProps {
  readonly controls: CatalogueControls;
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

export const RecyclerPage = (props: RecyclerPageProps) => {
  const readText = useWindowTexts();
  const { building, commands, settings } = props.controls.recycling;
  const recycling = createRecycling(props.controls);
  const { chosen, confirmation } = recycling;
  const chosenIds = createMemo(() => new Set(chosen().map(({ id }) => id)));
  const rest = followRest(props.controls.recycling);
  const [isAdding, setIsAdding] = createSignal(false);
  const isFull = () => chosen().length === settings.slotCount;
  onSettled(commands.requestStatus);
  return (
    <div class={styles['recycler']}>
      <div class={styles['stage']}>
        <Show when={isAdding() && !isFull()} fallback={<RecyclerMachine />}>
          <FurnitureBrowser
            building={building}
            canShow={({ canRecycle = false, id }) => canRecycle && !chosenIds().has(id)}
            onChoose={recycling.choose}
          >
            {(stack) => (
              <PushButton onPress={() => recycling.choose(stack())}>
                {readText('navigator.roomsettings.roomfilter.addword')}
              </PushButton>
            )}
          </FurnitureBrowser>
        </Show>
        <Show when={rest.status() === 'closed'}>
          <output class={styles['closed']}>{readText('recycler.info.closed')}</output>
        </Show>
      </div>
      <RecyclerWidget
        controls={props.controls}
        recycling={recycling}
        secondsToWait={rest.secondsLeft()}
        onAdd={() => setIsAdding((isShown) => !isShown)}
        canRecycle={isFull() && rest.status() === 'open' && confirmation.stage() === 'choosing'}
      />
      <Show when={confirmation.notice()}>
        {(notice) => <PlainAlert text={notice()} onClose={confirmation.cancel} />}
      </Show>
      <ShortageCard purchase={recycling.shortage} links={props.controls.links} />
    </div>
  );
};
