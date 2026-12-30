import type { Recycler } from '@volt/world';
import { createEffect, createMemo, onSettled, Repeat, Show } from 'solid-js';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ConfirmationButtons } from '../confirmation-buttons/confirmation-buttons.tsx';
import { followSource } from '../follow-source.ts';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { FurnitureBrowser } from '../inventory-panel/furniture-browser.tsx';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { createRecycling, type Recycling } from './create-recycling.ts';
import styles from './recycler-page.module.css';

interface RecyclerPageProps {
  readonly controls: CatalogueControls;
}

type Rest = Pick<Recycler, 'secondsToRest' | 'status'>;

interface RecyclerSlotsProps {
  readonly controls: CatalogueControls['recycling'];
  readonly recycling: Recycling;
}

const describeRest = ({ secondsToRest, status }: Rest): string => {
  if (status === 'closed') return 'The recycler is closed.';
  return status === 'resting' ? `The recycler rests for ${secondsToRest} seconds.` : '';
};

const RecyclerSlots = (props: RecyclerSlotsProps) => {
  const describer = createMemo(() => props.controls.building.loadDescriber());
  return (
    <div class={styles['slots']}>
      <Repeat count={props.controls.settings.slotCount}>
        {(position) => (
          <Show when={props.recycling.chosen()[position]} fallback={<span class={styles['slot']} />}>
            {(furniture) => (
              <IconCell
                title={describer()(furniture()).title}
                label={`Put back ${describer()(furniture()).title}`}
                iconUrl={describer()(furniture()).iconUrl}
                isSelected={false}
                onSelect={() => props.recycling.putBack(furniture().id)}
              />
            )}
          </Show>
        )}
      </Repeat>
    </div>
  );
};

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
  const { building, commands, recycler, settings } = props.controls.recycling;
  const recycling = createRecycling(props.controls);
  const { chosen, confirmation } = recycling;
  const chosenIds = createMemo(() => new Set(chosen().map(({ id }) => id)));
  const rest = followSource(recycler, ({ secondsToRest, status }): Rest => ({ secondsToRest, status }));
  const isFull = () => chosen().length === settings.slotCount;
  const notice = () => {
    if (confirmation.stage() !== 'choosing') return `Recycle these ${settings.slotCount}? You lose them for good.`;
    return [confirmation.notice(), describeRest(rest())].filter(Boolean).join(' ');
  };
  onSettled(commands.requestStatus);
  createEffect(rest, ({ secondsToRest, status }) => {
    if (status !== 'resting') return undefined;
    const timer = setTimeout(commands.requestStatus, secondsToRest * 1000);
    return () => clearTimeout(timer);
  });
  return (
    <div class={styles['recycler']}>
      <RecyclerMachine />
      <span>Choose {settings.slotCount} pieces of furniture and get a box with a prize.</span>
      <RecyclerSlots controls={props.controls.recycling} recycling={recycling} />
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
      <output>{notice()}</output>
      <footer class={styles['purchase']}>
        <strong>
          <PriceTag price={recycling.price} locateImage={props.controls.locateImage} />
        </strong>
        <ConfirmationButtons
          title="Recycle"
          confirmation={confirmation}
          canStart={isFull() && rest().status === 'open'}
          onStart={recycling.ask}
          onConfirm={recycling.recycle}
        />
      </footer>
    </div>
  );
};
