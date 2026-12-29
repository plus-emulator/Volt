import { canPlaceCompanion, type CompanionReference, type OwnedCompanion, type Room } from '@volt/world';
import { Show } from 'solid-js';
import type { CompanionControls } from '../companion-controls.ts';
import { FigureGrid } from '../figure-grid/figure-grid.tsx';
import { followSource } from '../follow-source.ts';
import type { NewThingsControls } from '../new-things-controls.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import type { RoomView } from '../room-view.ts';
import { CompanionSearch } from './companion-search.tsx';
import { createCompanionChoice } from './create-companion-choice.ts';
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
  readonly onOpenShop: () => void;
}

const THINGS = { pet: 'pets', bot: 'bots' } as const;

export const CompanionBrowser = (props: CompanionBrowserProps) => {
  const { newIds, owned, query, select, selected, setQuery, shown } = createCompanionChoice(props);
  const canPlace = followSource(props.room, (room) => canPlaceCompanion(room, props.kind));
  const place = (companion: OwnedCompanion | undefined): void => {
    if (companion && canPlace()) props.companions.carry(companion);
  };

  return (
    <OwnedBrowser
      details={
        <Show when={selected()}>
          {(companion) => (
            <CompanionDetails
              companion={companion()}
              controls={props.companions}
              canPlace={canPlace()}
              openPreview={props.openPreview}
              onPlace={() => place(companion())}
            />
          )}
        </Show>
      }
    >
      <CompanionSearch
        owned={owned() ?? []}
        query={query()}
        loadPetNames={props.companions.loadPetNames}
        onChange={setQuery}
      />
      <OwnedGrid
        things={THINGS[props.kind]}
        ownedCount={owned()?.length}
        isEmpty={!selected()}
        onOpenShop={props.onOpenShop}
      >
        <FigureGrid
          figures={shown()}
          newIds={newIds()}
          selectedId={selected()?.id}
          loadFigureImage={props.loadFigureImage}
          onSelect={select}
          onChoose={(id) => place(shown().find((companion) => companion.id === id))}
        />
      </OwnedGrid>
    </OwnedBrowser>
  );
};
