import { For, onCleanup, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { createMemberSearch } from './create-member-search.ts';
import styles from './member-browser.module.css';
import { MemberFinder } from './member-finder.tsx';
import { MemberPager } from './member-pager.tsx';
import { MemberRow } from './member-row.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import type { TextReader } from '../window-texts.tsx';

interface MemberBrowserProps extends GroupPanelProps {
  readonly word: TextReader;
  readonly onClose: () => void;
}

const MEMBERS_RULES: WindowRules = { size: [352, 431], place: 'center', margins: [33, 0, 3] };

export const MemberBrowser = (props: MemberBrowserProps) => {
  const search = createMemberSearch(props, props.word);
  onCleanup(props.controls.openGroup.forgetRemoval);

  return (
    <Panel
      title={props.word('group.members.title', { groupName: props.details.name })}
      rules={MEMBERS_RULES}
      onClose={() => props.onClose()}
    >
      <div class={styles['members']}>
        <MemberFinder
          badge={props.details.badge}
          word={props.word}
          filters={search.filters()}
          filter={search.filter()}
          isSearching={search.isSearching()}
          onFilter={search.setFilter}
          onType={search.setQuery}
        />
        <ul class={styles['rows']}>
          <For each={search.memberPage()?.members ?? []} keyed={({ accountId }) => accountId}>
            {(member) => <MemberRow member={member()} {...props} />}
          </For>
        </ul>
        <Show when={search.memberPage()}>
          {(page) => <MemberPager page={page()} word={props.word} onTurn={search.turn} />}
        </Show>
      </div>
    </Panel>
  );
};
