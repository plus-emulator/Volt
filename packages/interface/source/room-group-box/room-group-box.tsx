import type { GroupDetails } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followGroupDetails } from '../follow-group-details.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { createJoining } from '../group-membership/create-joining.ts';
import { findMembershipStep } from '../group-membership/membership-step.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-group-box.module.css';

interface RoomGroupBoxProps {
  readonly groupId: number;
  readonly controls: Pick<HotelControls, 'groups' | 'locateImage'>;
}

interface GroupBoxProps {
  readonly details: GroupDetails;
  readonly controls: Pick<HotelControls, 'groups' | 'locateImage'>;
}

const GroupAction = (props: GroupBoxProps) => {
  const readText = useWindowTexts();
  const { isAsked, join } = createJoining(props);
  const step = () => findMembershipStep(props.details);
  return (
    <Show
      when={props.details.role === 'owner'}
      fallback={
        <Show when={step() === 'join' || step() === 'request'}>
          <LookButton look="thick" isDisabled={isAsked()} onPress={join}>
            {readText(step() === 'join' ? 'group.join' : 'group.requestmembership')}
          </LookButton>
        </Show>
      }
    >
      <LookButton
        look="thick"
        onPress={() => props.controls.groups.windows.openPart({ groupId: props.details.id, part: 'management' })}
      >
        {readText('group.manage')}
      </LookButton>
    </Show>
  );
};

const GroupBox = (props: GroupBoxProps) => {
  const readText = useWindowTexts();
  const { locateImage } = props.controls;
  const { windows } = props.controls.groups;
  const [foldedDetails, setFoldedDetails] = createSignal<GroupDetails>();
  const isUnfolded = () => foldedDetails() !== props.details;
  const toggle = (): void => {
    setFoldedDetails(isUnfolded() ? props.details : undefined);
  };
  const picture = () => locateImage(isUnfolded() ? 'guilds/group_bg.png' : 'Events/event_bg_contracted.png');
  return (
    <section
      class={styles['box']}
      data-part="side-card"
      style={{ '--picture': `url("${picture()}")` }}
      data-unfolded={isUnfolded() ? '' : undefined}
    >
      <button
        class={styles['title']}
        data-part="heading"
        type="button"
        aria-expanded={isUnfolded() ? 'true' : 'false'}
        onClick={toggle}
      >
        <img src={locateImage('guilds/group_base_icon.png')} alt="" />
        {readText('group.homeroominfo.title')}
      </button>
      <Show when={isUnfolded()}>
        <button class={styles['group']} type="button" onClick={() => windows.open(props.details.id)}>
          <GroupBadgeImage code={props.details.badge} />
          <span class={styles['name']}>{props.details.name}</span>
        </button>
        <span class={styles['action']}>
          <GroupAction {...props} />
        </span>
      </Show>
    </section>
  );
};

export const RoomGroupBox = (props: RoomGroupBoxProps) => {
  const details = followGroupDetails(props.controls.groups, () => props.groupId);
  return <Show when={details()}>{(shown) => <GroupBox details={shown()} controls={props.controls} />}</Show>;
};
