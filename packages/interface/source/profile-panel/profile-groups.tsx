import type { PlayerProfile } from '@volt/world';
import { createEffect, createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import { ProfileGroupBadges } from './profile-group-badges.tsx';
import { ProfileGroupDetails } from './profile-group-details.tsx';
import styles from './profile-groups.module.css';

interface ProfileGroupsProps {
  readonly groups: PlayerProfile['groups'];
  readonly isOwnProfile: boolean;
  readonly controls: GroupControls;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onBrowseGroups: () => void;
  readonly onFavouriteChanged: () => void;
}

const NoGroups = (props: { readonly isOwnProfile: boolean; readonly onBrowse: () => void }) => (
  <div class={styles['empty']}>
    <span>{props.isOwnProfile ? "You don't have any group memberships" : 'No group memberships'}</span>
    <span>Habbo Groups are a great way to get some internet fame!</span>
    <button class={styles['browse']} type="button" onClick={() => props.onBrowse()}>
      <ArtIcon name="profile-group-rooms" title="" />
      Check out the hottest Groups
    </button>
  </div>
);

export const ProfileGroups = (props: ProfileGroupsProps) => {
  const [chosenId, setChosenId] = createSignal<number>();
  const shownId = () => (props.groups.find(({ id }) => id === chosenId()) ?? props.groups[0])?.id;
  const described = followSource(props.controls.groups, (groups) => groups.described);
  const details = () => (described()?.id === shownId() ? described() : undefined);
  createEffect(shownId, (groupId) => {
    if (groupId !== undefined) props.controls.commands.describe(groupId);
  });
  return (
    <section class={styles['groups']}>
      <div class={styles['column']}>
        <span>
          <b>Groups:</b> {props.groups.length}
        </span>
        <ProfileGroupBadges
          groups={props.groups}
          shownId={shownId()}
          canChooseFavourite={props.isOwnProfile}
          controls={props.controls}
          onShow={setChosenId}
          onFavouriteChanged={props.onFavouriteChanged}
        />
      </div>
      <div class={styles['details']}>
        <Show
          when={props.groups.length > 0}
          fallback={<NoGroups isOwnProfile={props.isOwnProfile} onBrowse={props.onBrowseGroups} />}
        >
          <Show when={details()} fallback={<p class={styles['loading']}>Loading group…</p>}>
            {(shown) => (
              <ProfileGroupDetails details={shown()} controls={props.controls} onEnterRoom={props.onEnterRoom} />
            )}
          </Show>
        </Show>
      </div>
    </section>
  );
};
