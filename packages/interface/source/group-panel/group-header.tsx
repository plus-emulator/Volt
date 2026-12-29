import type { GroupAccess, GroupDetails } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { describeDate } from '../describe-time.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import styles from './group-header.module.css';

interface GroupHeaderProps {
  readonly details: GroupDetails;
  readonly loadBadgeImage: GroupControls['loadBadgeImage'];
  readonly children: SolidElement;
}

const ACCESS_TEXTS: Readonly<Record<GroupAccess, string>> = {
  open: 'Anyone can join',
  request: 'New members need permission',
  closed: 'New members need an invitation',
};

export const GroupHeader = (props: GroupHeaderProps) => (
  <header class={styles['header']}>
    <span class={styles['badge']}>
      <GroupBadgeImage code={props.details.badge} loadBadgeImage={props.loadBadgeImage} />
    </span>
    <div class={styles['words']}>
      <strong class={styles['name']}>{props.details.name}</strong>
      <span>
        {ACCESS_TEXTS[props.details.access]}
        {props.details.canMembersDecorate ? ' · Members can decorate' : ''}
      </span>
      <span>
        Created <Show when={props.details.foundedOn}>{(date) => <>{describeDate(date())}</>}</Show> by{' '}
        {props.details.ownerName}
      </span>
    </div>
    {props.children}
  </header>
);
