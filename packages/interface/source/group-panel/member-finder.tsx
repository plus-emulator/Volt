import type { MemberFilter } from '@volt/world';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { SearchingIcon } from '../searching-icon/searching-icon.tsx';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { TextField } from '../text-field/text-field.tsx';
import styles from './member-browser.module.css';

const LONGEST_NAME = 125;

interface MemberFinderProps {
  readonly badge: string;
  readonly filters: readonly SelectOption<MemberFilter>[];
  readonly filter: MemberFilter;
  readonly isSearching: boolean;
  readonly onFilter: (filter: MemberFilter) => void;
  readonly onType: (query: string) => void;
}

export const MemberFinder = (props: MemberFinderProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['header']}>
      <GroupBadgeImage code={props.badge} />
      <TextField
        type="search"
        label={readText('group.members.searchinfo')}
        longestText={LONGEST_NAME}
        onInput={props.onType}
      />
      <span class={styles['searching']}>
        <SearchingIcon isSearching={props.isSearching} />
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
};
