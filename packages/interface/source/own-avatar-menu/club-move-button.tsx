import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './club-move-button.module.css';

interface ClubMoveButtonProps {
  readonly people: Pick<PeopleControls, 'announcements' | 'player'>;
  readonly onPress: () => void;
  readonly children: SolidElement;
}

const CLUB_LINK = 'habboUI/open/hccenter';

export const ClubMoveButton = (props: ClubMoveButtonProps) => {
  const { announcements, player } = props.people;
  const isClubMember = followSource(player, (source) => source.isClubMember);
  return (
    <Show
      when={isClubMember()}
      fallback={
        <PushButton onPress={() => announcements.links.follow(CLUB_LINK)}>
          {props.children}
          <span class={styles['mark']} data-locked>
            <ArtIcon name="club" title="(club)" />
          </span>
        </PushButton>
      }
    >
      <MenuCommand onPress={props.onPress}>{props.children}</MenuCommand>
    </Show>
  );
};
