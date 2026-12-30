import type { MemberFilter } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupWord } from '../group-words/group-words.ts';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './member-browser.module.css';

const LONGEST_NAME = 125;

interface MemberFinderProps {
  readonly badge: string;
  readonly word: GroupWord;
  readonly filters: readonly SelectOption<MemberFilter>[];
  readonly filter: MemberFilter;
  readonly isSearching: boolean;
  readonly onFilter: (filter: MemberFilter) => void;
  readonly onType: (query: string) => void;
}

export const MemberFinder = (props: MemberFinderProps) => (
  <div class={styles['header']}>
    <GroupBadgeImage code={props.badge} />
    <TextField
      type="search"
      label={props.word('group.members.searchinfo', 'Search for user...')}
      longestText={LONGEST_NAME}
      onInput={props.onType}
    />
    <span class={styles['searching']}>
      <Show when={props.isSearching}>
        <ArtIcon name="group-searching" title="" />
      </Show>
    </span>
    <SelectField
      look="boxed"
      title="Show"
      isTitleHidden
      options={props.filters}
      value={props.filter}
      onChange={props.onFilter}
    />
  </div>
);
