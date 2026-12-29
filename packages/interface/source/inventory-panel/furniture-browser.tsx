import type { NewThingId, OwnedFurniture } from '@volt/world';
import { createMemo, createSignal, type Element as SolidElement, onSettled, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { followSource } from '../follow-source.ts';
import type { ProductPreviewOpener } from '../product-preview.ts';
import { putNewFirst } from '../put-new-first.ts';
import { TextField } from '../text-field/text-field.tsx';
import { OwnedBrowser } from './owned-browser.tsx';
import { OwnedGrid } from './owned-grid.tsx';
import styles from './furniture-browser.module.css';
import { searchStacks } from './search-stacks.ts';
import { FurnitureDetails } from './furniture-details.tsx';
import { type FurnitureStack, stackFurniture } from '../stack-furniture.ts';
import { StackGrid } from './stack-grid.tsx';

interface FurnitureBrowserProps {
  readonly building: Pick<BuildingControls, 'inventory' | 'loadDescriber' | 'requestInventory'>;
  readonly canShow?: (furniture: OwnedFurniture) => boolean;
  readonly filter?: SolidElement;
  readonly newIds?: ReadonlySet<NewThingId>;
  readonly openPreview?: ProductPreviewOpener;
  readonly children: (stack: () => FurnitureStack) => SolidElement;
  readonly onChoose: (stack: FurnitureStack) => void;
}

export const FurnitureBrowser = (props: FurnitureBrowserProps) => {
  const { inventory, loadDescriber, requestInventory } = props.building;
  const furniture = followSource(inventory, () => inventory.furniture);
  const [selectedKey, setSelectedKey] = createSignal<string>();
  const [searchText, setSearchText] = createSignal('');
  const describer = createMemo(() => loadDescriber());
  const shownFurniture = () => [...(furniture()?.values() ?? [])].filter((owned) => props.canShow?.(owned) ?? true);
  const hasNewFurniture = ({ furniture: stacked }: FurnitureStack): boolean =>
    stacked.some(({ id }) => props.newIds?.has(id));
  const stacks = createMemo(() => putNewFirst(stackFurniture(shownFurniture()), hasNewFurniture));
  const foundStacks = createMemo(() => searchStacks(stacks(), searchText(), describer()));
  const selectedStack = createMemo(() => foundStacks().find(({ key }) => key === selectedKey()) ?? foundStacks()[0]);

  onSettled(() => {
    if (!inventory.furniture) requestInventory();
  });

  const findNotice = () => (furniture() ? 'No furniture found.' : 'Loading your furniture…');

  return (
    <OwnedBrowser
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
      <div class={styles['search']}>
        <TextField type="search" label="Search furniture" onInput={setSearchText} />
        {props.filter}
      </div>
      <OwnedGrid isEmpty={foundStacks().length === 0} notice={findNotice()}>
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
