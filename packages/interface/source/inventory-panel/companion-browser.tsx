import { canPlaceCompanion, type CompanionReference, type OwnedCompanion, type Room } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { FigureGrid } from '../figure-grid/figure-grid.tsx';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './companion-browser.module.css';
import { StackDetails } from './stack-details.tsx';

interface CompanionBrowserProps {
  readonly kind: CompanionReference['kind'];
  readonly companions: CompanionControls;
  readonly room: Room;
  readonly loadFigureImage: RoomView['loadFigureImage'];
}

const EMPTY_MESSAGES = { pet: 'You have no pets here.', bot: 'You have no bots here.' };

export const CompanionBrowser = (props: CompanionBrowserProps) => {
  const { carry, commands, companions, loadPetNames } = props.companions;
  const owned = followSource(companions, () => companions.findOwned(props.kind));
  const canPlace = followSource(props.room, (room) => canPlaceCompanion(room, props.kind));
  const [selectedId, setSelectedId] = createSignal<number>();
  const petNames = createMemo(() => loadPetNames());
  const selected = () => owned()?.get(selectedId() ?? 0);
  const describe = ({ figure, kind, level, motto }: OwnedCompanion): string =>
    kind === 'pet' ? `${petNames().nameFigure(figure)}, level ${level}` : motto;
  const place = (companion: OwnedCompanion | undefined): void => {
    if (companion && canPlace()) carry(companion);
  };

  onSettled(() => {
    if (!owned()) commands.requestOwned(props.kind);
  });

  return (
    <div class={styles['browser']}>
      <Show
        when={owned()?.size}
        fallback={<p class={styles['notice']}>{owned() ? EMPTY_MESSAGES[props.kind] : 'Loading…'}</p>}
      >
        <div class={styles['companions']}>
          <FigureGrid
            figures={[...(owned()?.values() ?? [])]}
            selectedId={selectedId()}
            loadFigureImage={props.loadFigureImage}
            onSelect={setSelectedId}
            onChoose={(id) => place(owned()?.get(id))}
          />
        </div>
      </Show>
      <Show when={selected()}>
        {(companion) => (
          <StackDetails title={companion().name} text={describe(companion())}>
            <PushButton isDisabled={!canPlace()} onPress={() => place(companion())}>
              Place in room
            </PushButton>
          </StackDetails>
        )}
      </Show>
    </div>
  );
};
