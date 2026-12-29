import { type Element as SolidElement, Show } from 'solid-js';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { SearchRow } from '../search-row/search-row.tsx';
import type { FurnitureStack } from '../stack-furniture.ts';
import { createFurnitureChoice, type FurnitureSources } from './create-furniture-choice.ts';
import { FurnitureDetails } from './furniture-details.tsx';
import { FurnitureSearch } from './furniture-search.tsx';
import { OwnedBrowser } from './owned-browser.tsx';
import { OwnedGrid } from './owned-grid.tsx';
import { StackGrid } from './stack-grid.tsx';

interface FurnitureBrowserProps extends FurnitureSources {
  readonly hasFilters?: boolean;
  readonly openPreview?: ProductPreviewOpener | undefined;
  readonly onOpenShop?: () => void;
  readonly children: (stack: () => FurnitureStack) => SolidElement;
  readonly onChoose: (stack: FurnitureStack) => void;
}

export const FurnitureBrowser = (props: FurnitureBrowserProps) => {
  const choice = createFurnitureChoice(props);
  const { describer, foundStacks, furniture, hasNewFurniture, selectedStack, setSearchText, setSelectedKey } = choice;

  return (
    <OwnedBrowser
      search={
        <Show when={furniture()?.size}>
          <SearchRow label="Search furniture" onSearch={setSearchText}>
            <Show when={props.hasFilters}>
              <FurnitureSearch query={choice.query()} onChange={choice.setQuery} />
            </Show>
          </SearchRow>
        </Show>
      }
      details={
        <Show when={selectedStack()}>
          {(stack) => (
            <FurnitureDetails stack={stack()} describe={describer()} openPreview={props.openPreview}>
              {props.children(stack)}
            </FurnitureDetails>
          )}
        </Show>
      }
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
          onSelect={({ key }) => setSelectedKey(key)}
          onChoose={props.onChoose}
        />
      </OwnedGrid>
    </OwnedBrowser>
  );
};
