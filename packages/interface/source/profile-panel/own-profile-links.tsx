import { Show } from 'solid-js';
import { CHANGE_NAME_LINK } from '../change-name-link.ts';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-identity.module.css';

interface OwnProfileLinksProps {
  readonly controls: Pick<HotelControls, 'links' | 'openPanel' | 'player'>;
}

export const OwnProfileLinks = (props: OwnProfileLinksProps) => {
  const { links, openPanel, player } = props.controls;
  const readText = useWindowTexts();
  const canChangeName = followSource(player, ({ details }) => details?.canChangeName ?? false);
  return (
    <div class={styles['links']}>
      <LinkButton onPress={() => openPanel('figure')}>{readText('extended.profile.change.looks')}</LinkButton>
      <LinkButton onPress={() => openPanel('inventory', 'badge')}>
        {readText('extended.profile.change.badges')}
      </LinkButton>
      <Show when={canChangeName()}>
        <LinkButton onPress={() => links.follow(CHANGE_NAME_LINK)}>
          {readText('help.tutorial.button.changename')}
        </LinkButton>
      </Show>
    </div>
  );
};
