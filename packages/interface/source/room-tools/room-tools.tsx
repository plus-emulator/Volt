import type { Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { ToolbarButton } from '../toolbar-button/toolbar-button.tsx';
import styles from './room-tools.module.css';

interface RoomToolsProps {
  readonly isRoomOpen: boolean;
  readonly onToggleRoom: () => void;
  readonly children: SolidElement;
}

export const RoomTools = (props: RoomToolsProps) => (
  <div class={styles['tools']}>
    <ToolbarButton
      icon={<ArtIcon name="room" title="This room" />}
      title="This room"
      isPressed={props.isRoomOpen}
      onPress={props.onToggleRoom}
    />
    {props.children}
  </div>
);
