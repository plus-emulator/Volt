import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import styles from './room-tools.module.css';

interface RoomToolsProps {
  readonly isRoomOpen: boolean;
  readonly onToggleRoom: () => void;
}

export const RoomTools = (props: RoomToolsProps) => (
  <div class={styles['tools']}>
    <ToolbarButton icon="room" title="This room" isPressed={props.isRoomOpen} onPress={props.onToggleRoom} />
  </div>
);
