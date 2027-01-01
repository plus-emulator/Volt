import { type Element as SolidElement, Show } from 'solid-js';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { SearchRow } from '../search-row/search-row.tsx';
import type { DiscSongFinder } from '../song-preview/follow-disc-songs.ts';
import type { FurnitureStack } from '../stack-furniture.ts';
import { createFurnitureChoice, type FurnitureSources } from './create-furniture-choice.ts';
import { FurnitureDetails } from './furniture-details.tsx';
import { FurnitureSearch } from './furniture-search.tsx';
import { OwnedBrowser } from './owned-browser.tsx';
import { OwnedGrid } from './owned-grid.tsx';
import { StackGrid } from './stack-grid.tsx';

interface FurnitureBrowserProps extends FurnitureSources {
  readonly openPreview?: ProductPreviewOpener | undefined;
  readonly findSong?: DiscSongFinder;
  readonly onOpenShop?: () => void;
  readonly canRecycle?: boolean;
  readonly children: (stack: () => FurnitureStack) => SolidElement;
  readonly onChoose: (stack: FurnitureStack) => void;
  readonly onPlace?: (stack: FurnitureStack) => void;
  readonly onPull?: (stack: FurnitureStack) => void;
}

interface ChosenFurnitureProps extends FurnitureBrowserProps {
  readonly choice: ReturnType<typeof createFurnitureChoice>;
}

const ChosenFurniture = (props: ChosenFurnitureProps) => (
  <Show when={props.choice.selectedStack()}>
    {(stack) => (
      <FurnitureDetails
        stack={stack()}
        describe={props.choice.describer()}
        loadDescriptions={props.building.loadDescriptions}
        openPreview={props.openPreview}
        song={props.findSong?.(stack().top)}
        onPlace={props.onPlace}
        onPull={props.onPull}
      >
        {props.children(stack)}
      </FurnitureDetails>
    )}
  </Show>
);

export const FurnitureBrowser = (props: FurnitureBrowserProps) => {
  const choice = createFurnitureChoice(props);
  const { describer, foundStacks, furniture, hasNewFurniture, select, selectedStack, setSearchText } = choice;

  const pull = (stack: FurnitureStack): void => {
    select(stack);
    props.onPull?.(stack);
  };
  return (
    <OwnedBrowser
      things="furniture"
      search={
        <Show when={furniture()?.size}>
          <SearchRow label="Search furniture" onSearch={setSearchText}>
            <Show when={props.loadTraits}>
              <FurnitureSearch query={choice.query()} typeOptions={choice.typeOptions()} onChange={choice.setQuery} />
            </Show>
          </SearchRow>
        </Show>
      }
      details={<ChosenFurniture {...props} choice={choice} />}
    >
      <OwnedGrid
        things="furniture"
        ownedCount={furniture()?.size}
        isEmpty={foundStacks().length === 0}
        onOpenShop={props.onOpenShop}
      >
        <StackGrid
          stacks={foundStacks()}
          selectedKey={selectedStack()?.key}
          describe={describer()}
          hasNewFurniture={hasNewFurniture}
          onSelect={select}
          canRecycle={props.canRecycle}
          onChoose={props.onChoose}
          onPull={props.onPull && pull}
        />
      </OwnedGrid>
    </OwnedBrowser>
  );
};
