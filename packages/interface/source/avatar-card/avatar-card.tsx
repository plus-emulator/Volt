import type { Avatar } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { BadgeRow } from '../badge-row/badge-row.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { loadPanelArt } from '../panel-art.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { RelationshipList } from '../relationship-list/relationship-list.tsx';
import { SelectionCard } from '../selection-card/selection-card.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './avatar-card.module.css';
import { AvatarFacts } from './avatar-facts.tsx';
import { AvatarMotto } from './avatar-motto.tsx';
import { WornGroup } from './worn-group.tsx';

export interface AvatarCardProps {
  readonly target: Avatar;
  readonly isOwnAvatar: boolean;
  readonly people: PeopleControls;
  readonly onClose: () => void;
}

const CROCODILE_WORD = /crikey/i;

const CardTitle = (props: { readonly name: string; readonly onPress: () => void }) => {
  const readText = useWindowTexts();
  return (
    <button
      class={styles['name']}
      type="button"
      title={readText('infostand.profile.link.tooltip')}
      onClick={() => props.onPress()}
    >
      <span class={styles['home']}>
        <ArtIcon name="avatar-home" title="" />
      </span>
      {props.name}
    </button>
  );
};

export const AvatarCard = (props: AvatarCardProps) => {
  const { avatar, badges, contributions, groups, profile } = props.people;
  const openProfile = (): void => profile.open(props.target.accountId);
  loadPanelArt('selected-avatar');
  return (
    <SelectionCard
      label="Selected avatar"
      title={<CardTitle name={props.target.name} onPress={openProfile} />}
      onClose={props.onClose}
    >
      <div class={styles['looks']}>
        <button class={styles['portrait']} type="button" aria-label="Open profile" onClick={openProfile}>
          <Show
            when={CROCODILE_WORD.test(props.target.motto)}
            fallback={
              <Loading>
                <FigureImage avatar={props.target} />
              </Loading>
            }
          >
            <span class={styles['crocodile']}>
              <ArtIcon name="motto-crocodile" title="" />
            </span>
          </Show>
        </button>
        <div class={styles['badges']}>
          <BadgeRow accountId={props.target.accountId} controls={badges}>
            <WornGroup avatar={props.target} controls={groups} />
          </BadgeRow>
        </div>
      </div>
      <AvatarMotto avatar={props.target} isOwnAvatar={props.isOwnAvatar} onChange={avatar.changeMotto} />
      <AvatarFacts avatar={props.target} announcements={props.people.announcements} />
      <div class={styles['relationships']}>
        <RelationshipList accountId={props.target.accountId} controls={profile} />
      </div>
      <PlacedParts parts={contributions.parts.avatarCard} place={{ avatar: props.target }} />
    </SelectionCard>
  );
};
