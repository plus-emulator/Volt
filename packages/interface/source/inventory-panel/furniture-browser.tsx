import type { OwnedFurniture } from '@volt/world';
import { createMemo, createSignal, type Element as SolidElement, onSettled, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { describePlantRarity } from '../describe-plant-rarity.ts';
import { followSource } from '../follow-source.ts';
import { TextField } from '../text-field/text-field.tsx';
import styles from './furniture-browser.module.css';
import { searchStacks } from './search-stacks.ts';
import { StackDetails } from './stack-details.tsx';
import { type FurnitureStack, stackFurniture } from '../stack-furniture.ts';
import { StackGrid } from './stack-grid.tsx';

interface FurnitureBrowserProps {
  readonly building: BuildingControls;
  readonly canShow?: (furniture: OwnedFurniture) => boolean;
  readonly children: (stack: () => FurnitureStack) => SolidElement;
  readonly onChoose: (stack: FurnitureStack) => void;
}

const describeSeed = ({ seedRarity }: OwnedFurniture): string =>
  seedRarity === undefined ? '' : `Rarity: ${describePlantRarity(seedRarity)}`;

export const FurnitureBrowser = (props: FurnitureBrowserProps) => {
  const { inventory, loadDescriber, requestInventory } = props.building;
  const furniture = followSource(inventory, () => inventory.furniture);
  const [selectedKey, setSelectedKey] = createSignal<string>();
  const [searchText, setSearchText] = createSignal('');
  const describer = createMemo(() => loadDescriber());
  const shownFurniture = () => [...(furniture()?.values() ?? [])].filter((owned) => props.canShow?.(owned) ?? true);
  const stacks = createMemo(() => stackFurniture(shownFurniture()));
  const foundStacks = createMemo(() => searchStacks(stacks(), searchText(), describer()));
  const selectedStack = createMemo(() => foundStacks().find(({ key }) => key === selectedKey()));

  onSettled(() => {
    if (!inventory.furniture) requestInventory();
  });

  return (
    <div class={styles['browser']}>
      <TextField type="search" label="Search furniture" onInput={setSearchText} />
      <Show
        when={foundStacks().length > 0}
        fallback={<p class={styles['notice']}>{furniture() ? 'No furniture found.' : 'Loading your furniture…'}</p>}
      >
        <div class={styles['stacks']}>
          <StackGrid
            stacks={foundStacks()}
            selectedKey={selectedKey()}
            describe={describer()}
            onSelect={({ key }) => setSelectedKey(key)}
            onChoose={props.onChoose}
          />
        </div>
      </Show>
      <Show when={selectedStack()}>
        {(stack) => (
          <StackDetails title={describer()(stack().top).title} text={describeSeed(stack().top)}>
            {props.children(stack)}
          </StackDetails>
        )}
      </Show>
    </div>
  );
};
