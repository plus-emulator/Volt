import type { PlayerProfile } from '@volt/world';
import { createEffect, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { PeopleControls } from '../people-controls.ts';
import { StyledText } from '../styled-text/styled-text.tsx';
import { NoGroups } from './no-groups.tsx';
import { ProfileGroupBadges } from './profile-group-badges.tsx';
import { ProfileGroupDetails } from './profile-group-details.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './profile-groups.module.css';

interface ProfileGroupsProps {
  readonly groups: PlayerProfile['groups'];
  readonly isOwnProfile: boolean;
  readonly people: PeopleControls;
  readonly onEnterRoom: (roomId: number) => void;
  readonly onBrowseGroups: () => void;
  readonly onFavouriteChanged: () => void;
}

export const ProfileGroups = (props: ProfileGroupsProps) => {
  const { groups } = props.people;
  const readText = useWindowTexts();
  const [chosenId, setChosenId] = createSignal<number>();
  const shownId = () => (props.groups.find(({ id }) => id === chosenId()) ?? props.groups[0])?.id;
  const described = followSource(groups.groups, (source) => source.described);
  const details = () => (described()?.id === shownId() ? described() : undefined);
  createEffect(shownId, (groupId) => {
    if (groupId !== undefined) groups.commands.describe(groupId);
  });
  return (
    <section class={styles['groups']}>
      <div class={styles['column']}>
        <span class={styles['total']}>
          <StyledText name="extendedprofile.groups.count" values={{ count: props.groups.length }} />
        </span>
        <ProfileGroupBadges
          groups={props.groups}
          shownId={shownId()}
          canChooseFavourite={props.isOwnProfile}
          controls={groups}
          onShow={setChosenId}
          onFavouriteChanged={props.onFavouriteChanged}
        />
      </div>
      <div class={styles['details']} data-plate>
        <Show
          when={props.groups.length > 0}
          fallback={
            <NoGroups
              isOwnProfile={props.isOwnProfile}
              locateImage={groups.locateImage}
              onBrowse={props.onBrowseGroups}
            />
          }
        >
          <Show when={details()} fallback={<p class={styles['loading']}>{readText('generic.loading')}</p>}>
            {(shown) => <ProfileGroupDetails details={shown()} people={props.people} onEnterRoom={props.onEnterRoom} />}
          </Show>
        </Show>
      </div>
    </section>
  );
};
