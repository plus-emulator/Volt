import type { CompanionReference } from '@volt/world';
import { Show } from 'solid-js';
import { FigureGrid } from '../figure-grid/figure-grid.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { CompanionDetails } from './companion-details.tsx';
import { CompanionSearch } from './companion-search.tsx';
import { createCompanionChoice } from './create-companion-choice.ts';
import { OwnedBrowser } from './owned-browser.tsx';
import { OwnedGrid } from './owned-grid.tsx';

interface CompanionBrowserProps {
  readonly kind: CompanionReference['kind'];
  readonly controls: Pick<HotelControls, 'companions' | 'newThings' | 'room'>;
  readonly onOpenShop: () => void;
}

const THINGS = { pet: 'pets', bot: 'bots' } as const;

export const CompanionBrowser = (props: CompanionBrowserProps) => {
  const { canPlace, newIds, owned, place, pull, query, select, selected, setQuery, shown } = createCompanionChoice(
    props.controls,
    props.kind,
  );

  return (
    <OwnedBrowser
      things={THINGS[props.kind]}
      search={
        <Show when={props.kind === 'pet' && owned()?.length}>
          <CompanionSearch
            owned={owned() ?? []}
            query={query()}
            loadPetNames={props.controls.companions.loadPetNames}
            onChange={setQuery}
          />
        </Show>
      }
      details={
        <Show when={selected()}>
          {(companion) => (
            <CompanionDetails
              companion={companion()}
              loadPetNames={props.controls.companions.loadPetNames}
              canPlace={canPlace()}
              onPlace={() => place(companion())}
            />
          )}
        </Show>
      }
    >
      <OwnedGrid ownedCount={owned()?.length} isEmpty={!selected()} onOpenShop={props.onOpenShop}>
        <FigureGrid
          figures={shown()}
          newIds={newIds()}
          selectedId={selected()?.id}
          onSelect={select}
          onChoose={place}
          onPull={pull}
        />
      </OwnedGrid>
    </OwnedBrowser>
  );
};
