import type { ForumListName, ListedForum } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import styles from './forum-banner.module.css';

interface ForumBannerProps {
  readonly forum?: ListedForum | undefined;
  readonly list?: ForumListName | undefined;
  readonly title: string;
  readonly text: string;
  readonly children?: SolidElement;
  readonly onOpen?: (groupId: number) => void;
}

export const ForumBanner = (props: ForumBannerProps) => (
  <header class={styles['banner']}>
    <button
      class={styles['group']}
      type="button"
      disabled={!props.forum}
      onClick={() => props.forum && props.onOpen?.(props.forum.groupId)}
    >
      <span class={styles['picture']}>
        <Show when={props.forum} fallback={<ArtIcon name={`forum-list-${props.list ?? 'own'}`} title="" />}>
          {(forum) => <GroupBadgeImage code={forum().badge} />}
        </Show>
      </span>
      <strong class={styles['name']}>{props.title}</strong>
      <span class={styles['description']}>{props.text}</span>
    </button>
    {props.children}
  </header>
);
