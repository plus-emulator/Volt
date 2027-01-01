import type { GroupDetails } from '@volt/world';
import { createSignal, onCleanup, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import { createJoining } from '../group-panel/create-joining.ts';
import { findMembershipOffer } from '../group-panel/membership-offer.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-group-box.module.css';

interface RoomGroupBoxProps {
  readonly groupId: number;
  readonly controls: GroupControls;
}

interface GroupBoxProps {
  readonly details: GroupDetails;
  readonly controls: GroupControls;
}

const GroupAction = (props: GroupBoxProps) => {
  const readText = useWindowTexts();
  const { commands } = props.controls;
  const { isAsked, join } = createJoining(props, commands.join);
  const offer = () => findMembershipOffer(props.details);
  return (
    <Show
      when={props.details.role === 'owner'}
      fallback={
        <Show when={offer() === 'join' || offer() === 'request'}>
          <LookButton look="thick" isDisabled={isAsked()} onPress={join}>
            {readText(offer() === 'join' ? 'group.join' : 'group.requestmembership')}
          </LookButton>
        </Show>
      }
    >
      <LookButton look="thick" onPress={() => commands.openManagement(props.details.id)}>
        {readText('group.manage')}
      </LookButton>
    </Show>
  );
};

const GroupBox = (props: GroupBoxProps) => {
  const readText = useWindowTexts();
  const { commands, locateImage } = props.controls;
  const [foldedDetails, setFoldedDetails] = createSignal<GroupDetails>();
  const isUnfolded = () => foldedDetails() !== props.details;
  const toggle = (): void => {
    setFoldedDetails(isUnfolded() ? props.details : undefined);
  };
  const picture = () => locateImage(isUnfolded() ? 'guilds/group_bg.png' : 'Events/event_bg_contracted.png');
  return (
    <section
      class={styles['box']}
      style={{ 'background-image': `url("${picture()}")` }}
      data-unfolded={isUnfolded() ? '' : undefined}
    >
      <button class={styles['title']} type="button" aria-expanded={isUnfolded() ? 'true' : 'false'} onClick={toggle}>
        <img src={locateImage('guilds/group_base_icon.png')} alt="" />
        {readText('group.homeroominfo.title')}
      </button>
      <Show when={isUnfolded()}>
        <button class={styles['group']} type="button" onClick={() => commands.open(props.details.id)}>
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
  const { commands, groups } = props.controls;
  const details = followSource(groups, (source) => source.roomGroup);
  onSettled(() => commands.followRoomGroup(props.groupId));
  onCleanup(() => commands.followRoomGroup(undefined));
  return <Show when={details()}>{(shown) => <GroupBox details={shown()} controls={props.controls} />}</Show>;
};
