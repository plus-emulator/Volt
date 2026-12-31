import { createMemo, createSignal, For, Loading, Show } from 'solid-js';
import type { FoundFurniture, FurnitureSearch } from '../building-controls.ts';
import { FurnitureRow } from '../furniture-row/furniture-row.tsx';
import { SelectableRow } from '../selectable-row/selectable-row.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './furniture-picker.module.css';

interface FurniturePickerProps {
  readonly loadSearch: () => Promise<FurnitureSearch>;
  readonly picked: FoundFurniture | undefined;
  readonly onPick: (furniture: FoundFurniture) => void;
}

const SHORTEST_SEARCH = 2;

export const FurniturePicker = (props: FurniturePickerProps) => {
  const readText = useWindowTexts();
  const search = createMemo(() => props.loadSearch());
  const [words, setWords] = createSignal('');
  const found = () => (words().trim().length < SHORTEST_SEARCH ? [] : search()(words()));
  const isPicked = ({ kind, typeId }: FoundFurniture) => props.picked?.kind === kind && props.picked.typeId === typeId;
  return (
    <div class={styles['picker']}>
      <TextField
        type="search"
        label={readText('wiredcontracts.element.itemtype.selection')}
        text={words()}
        onInput={setWords}
      />
      <Loading fallback="…">
        <div class={styles['found']}>
          <For each={found()}>
            {(furniture) => (
              <SelectableRow
                label={furniture.title}
                isSelected={isPicked(furniture)}
                onSelect={() => props.onPick(furniture)}
              >
                <FurnitureRow title={furniture.title} iconUrl={furniture.iconUrl} note={furniture.className} />
              </SelectableRow>
            )}
          </For>
        </div>
        <p class={styles['count']}>{readText('wiredcontracts.element.show_count', { amount: found().length })}</p>
      </Loading>
      <Show when={props.picked}>
        {(picked) => (
          <p class={styles['picked']}>
            {readText('wiredcontracts.element.itemtype.furni_code')} {picked().className}
          </p>
        )}
      </Show>
    </div>
  );
};
