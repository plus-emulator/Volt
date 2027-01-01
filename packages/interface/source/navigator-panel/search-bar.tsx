import type { RoomFilter } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { QueryDraft } from './create-query-draft.ts';
import styles from './navigator-panel.module.css';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

const LONGEST_QUERY = 100;

interface SearchBarProps {
  readonly draft: QueryDraft;
  readonly onRepeat: () => void;
}

const FILTERS: readonly (SelectOption<RoomFilter> & { readonly title: WindowTextKey })[] = [
  { value: '', title: 'navigator.filter.anything' },
  { value: 'roomname', title: 'navigator.filter.room.name' },
  { value: 'owner', title: 'navigator.filter.owner' },
  { value: 'tag', title: 'navigator.filter.tag' },
  { value: 'group', title: 'navigator.filter.group' },
];

const RepeatButton = (props: { readonly onPress: () => void }) => {
  loadPanelArt('clear-search');
  return (
    <PushButton isMainAction label="Search again" onPress={props.onPress}>
      <ArtIcon name="search-again" title="↻" />
    </PushButton>
  );
};

export const SearchBar = (props: SearchBarProps) => {
  const readText = useWindowTexts();
  const filters = createMemo(() => FILTERS.map(({ title, value }) => ({ value, title: readText(title) })));
  const wanted = () => props.draft.current();
  return (
    <div class={styles['query']}>
      <SelectField
        isTitleHidden
        title={readText('navigator.tooltip.filter.type')}
        options={filters()}
        value={wanted().filter}
        onChange={(filter) => props.draft.change({ filter })}
      />
      <span
        class={styles['field']}
        title={readText('navigator.tooltip.filter.input')}
        data-left-over={wanted().isLeftOver ? '' : undefined}
        onFocusIn={() => {
          if (wanted().isLeftOver) props.draft.change({ isLeftOver: false });
        }}
      >
        <TextField
          type="search"
          label={readText('navigator.filter.input.placeholder')}
          longestText={LONGEST_QUERY}
          text={wanted().text}
          onInput={(text) => props.draft.change({ text })}
          onEnter={props.draft.search}
        />
      </span>
      <Show when={wanted().canRepeat}>
        <RepeatButton onPress={props.onRepeat} />
      </Show>
    </div>
  );
};
