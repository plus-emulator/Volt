import type { FurnitureType, Inventory } from '@volt/world';
import { Show } from 'solid-js';
import type { BuildingControls } from '../building-controls.ts';
import { useEtchedField } from '../etched-field/use-etched-field.ts';
import { createFurnitureChoice } from '../inventory-panel/create-furniture-choice.ts';
import { StackCell } from '../inventory-panel/stack-grid.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import { SearchRow } from '../search-row/search-row.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ChosenStack } from './chosen-stack.tsx';
import styles from './stored-furniture.module.css';

interface StoredFurnitureProps {
  readonly stored: Inventory;
  readonly building: Pick<BuildingControls, 'loadDescriber' | 'loadDescriptions' | 'loadFurniturePainter'>;
  readonly canWithdraw: boolean;
  readonly onWithdraw: (type: FurnitureType, amount: number) => void;
}

const FEWEST_SEARCHED = 31;
const CELL_SIZE = IS_TOUCH ? 57 : 45;

const requestNothing = (): void => undefined;

export const StoredFurniture = (props: StoredFurnitureProps) => {
  const readText = useWindowTexts();
  const etchedField = useEtchedField();
  const { describer, foundStacks, select, selectedStack, setSearchText, stackCount } = createFurnitureChoice({
    building: {
      inventory: props.stored,
      loadDescriber: props.building.loadDescriber,
      loadDescriptions: props.building.loadDescriptions,
      requestInventory: requestNothing,
    },
  });
  return (
    <div class={styles['contents']}>
      <div class={[styles['stored'], etchedField]}>
        <Show when={stackCount() >= FEWEST_SEARCHED}>
          <SearchRow label={readText('catalog.search')} onSearch={setSearchText} />
        </Show>
        <Show
          when={foundStacks().length > 0}
          fallback={<p class={styles['notice']}>{readText('wiredchests.furni_chest.no_items')}</p>}
        >
          <VirtualGrid entries={foundStacks()} cellWidth={CELL_SIZE} cellHeight={CELL_SIZE}>
            {(stack) => (
              <span class={styles['cell']}>
                <StackCell
                  stack={stack()}
                  selectedKey={selectedStack()?.key}
                  describe={describer()}
                  onSelect={select}
                />
              </span>
            )}
          </VirtualGrid>
        </Show>
      </div>
      <ChosenStack
        stack={selectedStack()}
        describe={describer()}
        loadFurniturePainter={props.building.loadFurniturePainter}
        canWithdraw={props.canWithdraw}
        onWithdraw={props.onWithdraw}
      />
    </div>
  );
};
