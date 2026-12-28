import { createMemo, createSignal, onCleanup, onSettled, Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { TextField } from '../text-field/text-field.tsx';
import styles from './furniture-browser.module.css';
import { searchStacks } from './search-stacks.ts';
import { StackDetails } from './stack-details.tsx';
import { type FurnitureStack, stackFurniture } from './stack-furniture.ts';
import { StackGrid } from './stack-grid.tsx';

interface FurnitureBrowserProps {
  readonly building: BuildingControls;
  readonly canBuild: boolean;
}

export const FurnitureBrowser = (props: FurnitureBrowserProps) => {
  const { inventory, loadDescriber, requestInventory } = props.building;
  const [furniture, setFurniture] = createSignal(inventory.furniture);
  const [selectedKey, setSelectedKey] = createSignal<string>();
  const [searchText, setSearchText] = createSignal('');
  const describer = createMemo(() => loadDescriber());
  const stacks = createMemo(() => stackFurniture(furniture()?.values() ?? []));
  const foundStacks = createMemo(() => searchStacks(stacks(), searchText(), describer()));
  const selectedStack = createMemo(() => foundStacks().find(({ key }) => key === selectedKey()));
  const place = (stack: FurnitureStack): void => {
    if (props.canBuild) props.building.carryFromInventory(stack.top);
  };

  onCleanup(inventory.subscribe(() => setFurniture(inventory.furniture)));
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
        <StackGrid
          stacks={foundStacks()}
          selectedKey={selectedKey()}
          describe={describer()}
          onSelect={({ key }) => setSelectedKey(key)}
          onPlace={place}
        />
      </Show>
      <Show when={selectedStack()}>
        {(stack) => (
          <StackDetails
            title={describer()(stack().top).title}
            canPlace={props.canBuild}
            onPlace={() => place(stack())}
          />
        )}
      </Show>
    </div>
  );
};
