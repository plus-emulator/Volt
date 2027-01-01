import { type FoundFurniture, type FurnitureSearch, type PluginApi, TextField } from '@volt/plugin-api';
import { createSignal, Show } from 'solid-js';
import { StatusLine } from '../status-line/status-line.tsx';
import { FurnitureChoices } from './furniture-choices.tsx';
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
  const [isLoading, setIsLoading] = createSignal(false);
  let loadedSearch: Promise<FurnitureSearch> | undefined;

  const search = async (typedWords: string): Promise<void> => {
    setWords(typedWords);
    if (typedWords.trim().length < SHORTEST_SEARCH) {
      setFound([]);
      return;
    }
    loadedSearch ??= props.hotel.loadFurnitureSearch();
    setIsLoading(true);
    const findFurniture = await loadedSearch;
    setIsLoading(false);
    if (words() === typedWords) setFound(findFurniture(typedWords));
  };

  return (
    <div class={styles['search']}>
      <TextField
        type="search"
        label={title()}
        text={words()}
        longestText={LONGEST_SEARCH}
        onInput={(typedWords) => void search(typedWords)}
      />
      <Show when={isLoading()}>
        <StatusLine status={{ tone: 'busy', text: props.hotel.text('loading') }} />
      </Show>
      <Show when={found().length > 0}>
        <FurnitureChoices
          furniture={found()}
          onPick={(furniture) => {
            props.onPick(furniture);
            void search('');
          }}
        />
      </Show>
    </div>
  );
};
