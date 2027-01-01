import { Show } from 'solid-js';
import { CHANGE_NAME_LINK } from '../change-name-link.ts';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-identity.module.css';

interface OwnProfileLinksProps {
  readonly people: Pick<PeopleControls, 'announcements' | 'player' | 'profile'>;
}

export const OwnProfileLinks = (props: OwnProfileLinksProps) => {
  const { announcements, player, profile } = props.people;
  const readText = useWindowTexts();
  const canChangeName = followSource(player, ({ details }) => details?.canChangeName ?? false);
  return (
    <div class={styles['links']}>
      <LinkButton onPress={profile.changeFigure}>{readText('extended.profile.change.looks')}</LinkButton>
      <LinkButton onPress={profile.changeBadges}>{readText('extended.profile.change.badges')}</LinkButton>
      <Show when={canChangeName()}>
        <LinkButton onPress={() => announcements.links.follow(CHANGE_NAME_LINK)}>
          {readText('help.tutorial.button.changename')}
        </LinkButton>
      </Show>
    </div>
  );
};
