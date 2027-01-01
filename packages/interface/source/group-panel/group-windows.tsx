import type { GroupDetails } from '@volt/world';
import { type Accessor, createMemo, Show } from 'solid-js';
import { followGroupDetails } from '../follow-group-details.ts';
import type { GroupControls } from '../group-controls.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { ClubRequiredWindow } from './club-required-window.tsx';
import { GroupPanel } from './group-panel.tsx';

const followOpenGroup = (controls: GroupControls): Accessor<GroupDetails | undefined> => {
  const { groups, windows } = controls;
  const wanted = followGroupDetails(controls, () => windows.wanted()?.groupId);
  return createMemo<GroupDetails | undefined>((shown) => {
    if (!windows.wanted()) return undefined;
    return wanted() ?? (shown && groups.detailsById.get(shown.id));
  });
};

export const GroupWindows = (props: {
  readonly controls: Pick<
    HotelControls,
    'friends' | 'groups' | 'links' | 'locateImage' | 'navigator' | 'player' | 'profile'
  >;
}) => {
  const details = followOpenGroup(props.controls.groups);
  return (
    <>
      <Show when={details()}>{(shown) => <GroupPanel details={shown()} controls={props.controls} />}</Show>
      <Show when={props.controls.groups.windows.clubNeed()}>
        {(action) => <ClubRequiredWindow action={action()} controls={props.controls} />}
      </Show>
    </>
  );
};
