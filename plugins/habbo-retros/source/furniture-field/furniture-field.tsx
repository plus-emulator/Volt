import { type FoundFurniture, type FurnitureSearch, LabelledField, type PluginApi, TextField } from '@volt/plugin-api';
import { createSignal, For } from 'solid-js';
import styles from './furniture-field.module.css';

interface FurnitureFieldProps {
  readonly hotel: PluginApi;
  readonly onPick: (furniture: FoundFurniture) => void;
}

const SHORTEST_SEARCH = 2;
const LONGEST_SEARCH = 40;

export const FurnitureField = (props: FurnitureFieldProps) => {
  const title = () => props.hotel.text('setup.furni_search');
  const [words, setWords] = createSignal('');
  const [found, setFound] = createSignal<readonly FoundFurniture[]>([]);
  let loadedSearch: Promise<FurnitureSearch> | undefined;

  const search = async (typedWords: string): Promise<void> => {
    setWords(typedWords);
    if (typedWords.trim().length < SHORTEST_SEARCH) {
      setFound([]);
      return;
    }
    loadedSearch ??= props.hotel.loadFurnitureSearch();
    const findFurniture = await loadedSearch;
    if (words() === typedWords) setFound(findFurniture(typedWords));
  };

  return (
    <div>
      <LabelledField title={title()}>
        <TextField
          type="search"
          label={title()}
          text={words()}
          longestText={LONGEST_SEARCH}
          onInput={(typedWords) => void search(typedWords)}
        />
      </LabelledField>
      <For each={found()}>
        {(furniture) => (
          <button
            class={styles['furniture']}
            type="button"
            onClick={() => {
              props.onPick(furniture);
              void search('');
            }}
          >
            <img src={furniture.iconUrl} alt="" />
            {furniture.title}
          </button>
        )}
      </For>
    </div>
  );
};
