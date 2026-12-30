import type { GroupAccess, GroupDetails } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { describeDate } from '../describe-time.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import styles from './group-header.module.css';
import type { GroupWord } from '../group-words/group-words.ts';

interface GroupHeaderProps {
  readonly details: GroupDetails;
  readonly word: GroupWord;
  readonly locateImage: (path: string) => string;
  readonly children: SolidElement;
}

const ACCESS_TEXTS: Readonly<Record<GroupAccess, string>> = {
  open: 'Anyone can join',
  request: 'New members need permission',
  closed: 'New members need an invitation',
};

export const GroupHeader = (props: GroupHeaderProps) => {
  const created = () => {
    const date = props.details.foundedOn ? describeDate(props.details.foundedOn) : '';
    const [before = '', after = ''] = props
      .word('group.created', 'Created %date% by %owner%', { date })
      .split('%owner%');
    return { before, after };
  };
  return (
    <header class={styles['header']}>
      <span class={styles['badge']}>
        <GroupBadgeImage code={props.details.badge} />
      </span>
      <div class={styles['words']}>
        <strong class={styles['name']}>{props.details.name}</strong>
        <span class={styles['access']}>
          {ACCESS_TEXTS[props.details.access]}
          <Show when={props.details.canMembersDecorate}>
            <img
              class={styles['decorate']}
              src={props.locateImage('guilds/group_decorate_icon.png')}
              alt=""
              title={props.word('group.memberscandecorate', 'Members can decorate')}
            />
          </Show>
        </span>
        <span class={styles['created']}>
          {created().before}
          <u>{props.details.ownerName}</u>
          {created().after}
        </span>
      </div>
      {props.children}
    </header>
  );
};
