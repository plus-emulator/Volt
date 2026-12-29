import { canPlaceCompanion, type CompanionReference, type OwnedCompanion, type Room } from '@volt/world';
import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { FigureGrid } from '../figure-grid/figure-grid.tsx';
import { followSource } from '../follow-source.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import { putNewFirst } from '../put-new-first.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { RoomView } from '../room-view.ts';
import { viewNewThings } from '../view-new-things.ts';
import { OwnedBrowser } from './owned-browser.tsx';
import { OwnedGrid } from './owned-grid.tsx';
import { CompanionDetails } from './companion-details.tsx';

interface CompanionBrowserProps {
  readonly kind: CompanionReference['kind'];
  readonly companions: CompanionControls;
  readonly newThings: NewThingsControls;
  readonly room: Room;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly openPreview: ProductPreviewOpener;
}

const EMPTY_MESSAGES = { pet: 'You have no pets here.', bot: 'You have no bots here.' };

export const CompanionBrowser = (props: CompanionBrowserProps) => {
  const { carry, commands, companions } = props.companions;
  const owned = followSource(companions, () => companions.findOwned(props.kind));
  const newIds = viewNewThings(props.newThings, props.kind);
  const shown = createMemo(() => putNewFirst([...(owned()?.values() ?? [])], ({ id }) => newIds().has(id)));
  const canPlace = followSource(props.room, (room) => canPlaceCompanion(room, props.kind));
  const [selectedId, setSelectedId] = createSignal<number>();
  const selected = () => owned()?.get(selectedId() ?? 0) ?? shown()[0];
  const place = (companion: OwnedCompanion | undefined): void => {
    if (companion && canPlace()) carry(companion);
  };

  onSettled(() => {
    if (!owned()) commands.requestOwned(props.kind);
  });

  const findNotice = () => (owned() ? EMPTY_MESSAGES[props.kind] : 'Loading…');

  return (
    <OwnedBrowser
      details={
        <Show when={selected()}>
          {(companion) => (
            <CompanionDetails companion={companion()} controls={props.companions} openPreview={props.openPreview}>
              <PushButton isMainAction isDisabled={!canPlace()} onPress={() => place(companion())}>
                Place in room
              </PushButton>
            </CompanionDetails>
          )}
        </Show>
      }
    >
      <OwnedGrid isEmpty={!selected()} notice={findNotice()}>
        <FigureGrid
          figures={shown()}
          newIds={newIds()}
          selectedId={selected()?.id}
          loadFigureImage={props.loadFigureImage}
          onSelect={setSelectedId}
          onChoose={(id) => place(owned()?.get(id))}
        />
      </OwnedGrid>
    </OwnedBrowser>
  );
};
