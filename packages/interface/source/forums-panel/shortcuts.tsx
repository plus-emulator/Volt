import { For } from 'solid-js';
import type { ForumListName, Forums } from '@volt/world';
import { followSource } from '../follow-source.ts';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './shortcuts.module.css';

interface ShortcutsProps {
  readonly forums: Forums;
  readonly onBrowse: (list: ForumListName) => void;
}

const SHORTCUTS = [
  { list: 'own', key: 'groupforum.view.shortcuts.my' },
  { list: 'active', key: 'groupforum.view.shortcuts.active' },
  { list: 'popular', key: 'groupforum.view.shortcuts.popular' },
] as const;

export const Shortcuts = (props: ShortcutsProps) => {
  const readText = useWindowTexts();
  const unreadCount = followSource(props.forums, (forums) => forums.unreadCount);
  return (
    <nav class={styles['shortcuts']}>
      <b>{readText('groupforum.view.shortcuts.header')}</b>
      <For each={SHORTCUTS}>
        {({ key, list }) => (
          <span>
            <StyledText
              name={list === 'own' && unreadCount() > 0 ? 'groupforum.view.shortcuts.my.unread' : key}
              values={{ unread_count: unreadCount() }}
              onFollow={() => props.onBrowse(list)}
            />
          </span>
        )}
      </For>
    </nav>
  );
};
