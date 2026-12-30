import type { BadgeKit, NewGroup, Player } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { ColorBox, DraftBadgeBox } from '../group-form/group-look-boxes.tsx';
import windowStyles from '../group-form/group-window.module.css';
import type { GroupWord } from '../group-words/group-words.ts';
import styles from './founding-summary.module.css';

interface FoundingSummaryProps {
  readonly badgeKit: BadgeKit;
  readonly draft: NewGroup;
  readonly word: GroupWord;
  readonly player: Player;
}

const SUMMARY_TEXT =
  'Your Group is now set up and ready to go. When you have purchased your Group, you can start inviting users and giving rights to members.';

export const FoundingSummary = (props: FoundingSummaryProps) => {
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  return (
    <>
      <strong class={styles['name']}>{props.draft.name}</strong>
      <p class={styles['text']}>{props.word('group.create.confirm.info', SUMMARY_TEXT)}</p>
      <b class={[windowStyles['boxTitle'], styles['badgeTitle']]}>
        {props.word('group.create.confirm.guildbadge', 'Group Badge')}
      </b>
      <span class={styles['badge']}>
        <DraftBadgeBox badgeKit={props.badgeKit} draft={props.draft} />
      </span>
      <b class={[windowStyles['boxTitle'], styles['colorTitle']]}>
        {props.word('group.create.confirm.guildcolors', 'Group Colors')}
      </b>
      <span class={styles['colors']}>
        <ColorBox badgeKit={props.badgeKit} draft={props.draft} />
      </span>
      <Show when={!isClubMember()}>
        <div class={styles['club']}>
          <ArtIcon name="group-club" title="" />
          <b>{props.word('group.create.confirm.viprequired', 'HC membership required')}</b>
          <span>{props.word('group.create.confirm.getvip', 'Click here to get it.')}</span>
        </div>
      </Show>
    </>
  );
};
