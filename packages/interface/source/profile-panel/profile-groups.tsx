import type { GroupDetails, PlayerProfile } from '@volt/world';
import { type Accessor, createEffect, createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';
import type { PeopleControls } from '../people-controls.ts';
import cornerStyles from '../pixel-corners/pixel-corners.module.css';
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

const followGroupDetails = (
  { commands, groups }: GroupControls,
  shownId: Accessor<number | undefined>,
): Accessor<GroupDetails | undefined> => {
  const described = followSource(groups, (source) => source.described);
  const details = createMemo<GroupDetails | undefined>((kept) =>
    [described(), kept].find((known) => known?.id === shownId()),
  );
  createEffect(shownId, (groupId) => {
    if (groupId !== undefined) commands.describe(groupId);
  });
  createEffect(
    () => ({ kept: details(), latest: described() }),
    ({ kept, latest }) => {
      if (kept && kept !== latest) commands.describe(kept.id);
    },
  );
  return details;
};

export const ProfileGroups = (props: ProfileGroupsProps) => {
  const { groups } = props.people;
  const readText = useWindowTexts();
  const [chosenId, setChosenId] = createSignal<number>();
  const shownId = () => (props.groups.find(({ id }) => id === chosenId()) ?? props.groups[0])?.id;
  const details = followGroupDetails(groups, shownId);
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
      <div class={[styles['details'], cornerStyles['cut']]}>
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
