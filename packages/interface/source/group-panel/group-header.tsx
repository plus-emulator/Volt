import type { GroupAccess, GroupDetails } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { describeDate } from '../describe-time.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import styles from './group-header.module.css';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';

interface GroupHeaderProps {
  readonly details: GroupDetails;
  readonly locateImage: (path: string) => string;
  readonly children: SolidElement;
}

const ACCESS_KEYS: Readonly<Record<GroupAccess, WindowTextKey>> = {
  open: 'groups.detail.type.0',
  request: 'groups.detail.type.1',
  closed: 'groups.detail.type.2',
};

export const GroupHeader = (props: GroupHeaderProps) => {
  const readText = useWindowTexts();
  const date = () => (props.details.foundedOn ? describeDate(props.details.foundedOn) : '');
  return (
    <header class={styles['header']}>
      <span class={styles['badge']}>
        <GroupBadgeImage code={props.details.badge} />
      </span>
      <div class={styles['words']}>
        <strong class={styles['name']}>{props.details.name}</strong>
        <span class={styles['access']}>
          {readText(ACCESS_KEYS[props.details.access])}
          <Show when={props.details.canMembersDecorate}>
            <img
              class={styles['decorate']}
              src={props.locateImage('guilds/group_decorate_icon.png')}
              alt=""
              title={readText('group.memberscandecorate')}
            />
          </Show>
        </span>
        <span class={styles['created']}>
          {readText('groups.detail.created', { date: date() })}
          <u>{props.details.ownerName}</u>
        </span>
      </div>
      {props.children}
    </header>
  );
};
