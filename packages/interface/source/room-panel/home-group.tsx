import type { RoomGroup } from '@volt/world';
import { GroupBadgeImage } from '../group-badge-image/group-badge-image.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-summary.module.css';

interface HomeGroupProps {
  readonly group: RoomGroup;
  readonly onOpen: () => void;
}

export const HomeGroup = (props: HomeGroupProps) => {
  const text = useWindowTexts();
  return (
    <button class={styles['group']} type="button" onClick={() => props.onOpen()}>
      <GroupBadgeImage code={props.group.badge} />
      <span>{text('navigator.guildbase', { groupName: props.group.name })}</span>
    </button>
  );
};
