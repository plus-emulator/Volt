import { createEffect, type Element as SolidElement, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import type { GroupControls } from '../group-controls.ts';
import styles from './group-badge-button.module.css';

interface GroupBadgeButtonProps {
  readonly groupId: number;
  readonly title: string;
  readonly controls: GroupControls;
  readonly children?: SolidElement;
}

export const GroupBadgeButton = (props: GroupBadgeButtonProps) => {
  const { commands, groups, loadBadgeImage } = props.controls;
  const badges = followSource(groups, ({ badgesByGroupId }) => badgesByGroupId);
  createEffect(
    () => props.groupId,
    (groupId) => {
      if (!groups.badgesByGroupId.has(groupId)) commands.requestRoomBadges();
    },
  );
  return (
    <button
      class={styles['button']}
      type="button"
      title={props.title}
      aria-label={props.title}
      onClick={() => commands.open(props.groupId)}
    >
      <Show when={badges().get(props.groupId)}>
        {(code) => <GroupBadgeImage code={code()} loadBadgeImage={loadBadgeImage} />}
      </Show>
      {props.children}
    </button>
  );
};
