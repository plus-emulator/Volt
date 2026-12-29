import type { Element as SolidElement } from 'solid-js';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { ForumPageProps } from './forums-panel-props.ts';
import styles from './forums-panel.module.css';

interface ForumHeadingProps extends ForumPageProps {
  readonly children?: SolidElement;
}

export const ForumHeading = (props: ForumHeadingProps) => (
  <header class={styles['heading']}>
    <span class={styles['badge']}>
      <GroupBadgeImage code={props.forum.badge} loadBadgeImage={props.groups.loadBadgeImage} />
    </span>
    <div class={styles['name']}>
      <h3>{props.forum.name}</h3>
      <span>
        Threads: {props.forum.threadCount} · Messages: {props.forum.messageCount}
      </span>
    </div>
    {props.children}
  </header>
);
