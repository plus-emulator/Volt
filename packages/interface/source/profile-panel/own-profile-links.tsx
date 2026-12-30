import { Portal } from '@solidjs/web';
import { createSignal, Show } from 'solid-js';
import { ChangeName } from '../change-name/change-name.tsx';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-identity.module.css';

interface OwnProfileLinksProps {
  readonly people: Pick<PeopleControls, 'avatar' | 'player' | 'profile'>;
}

export const OwnProfileLinks = (props: OwnProfileLinksProps) => {
  const { avatar, player, profile } = props.people;
  const readText = useWindowTexts();
  const canChangeName = followSource(player, ({ details }) => details?.canChangeName ?? false);
  const [isChangingName, setChangingName] = createSignal(false);
  return (
    <div class={styles['links']}>
      <LinkButton onPress={profile.changeFigure}>{readText('extended.profile.change.looks')}</LinkButton>
      <LinkButton onPress={profile.changeBadges}>{readText('extended.profile.change.badges')}</LinkButton>
      <Show when={canChangeName()}>
        <LinkButton onPress={() => setChangingName(true)}>{readText('help.tutorial.button.changename')}</LinkButton>
        <Show when={isChangingName()}>
          <Portal>
            <ModalCard
              title={readText('tutorial.name_change.title.main')}
              text={readText('tutorial.name_change.info.select')}
              field={() => <ChangeName avatar={avatar} player={player} />}
              onClose={() => setChangingName(false)}
            >
              {(close) => <LinkButton onPress={close}>{readText('generic.cancel')}</LinkButton>}
            </ModalCard>
          </Portal>
        </Show>
      </Show>
    </div>
  );
};
