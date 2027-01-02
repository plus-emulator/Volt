import { ChatLog } from '../chat-log/chat-log.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { OpenWiredRoom } from '../wired-room/open-wired-room.tsx';
import styles from './spectator-view.module.css';

interface SpectatorViewProps {
  readonly controls: HotelControls;
}

const ignoreClick = (): void => undefined;

export const SpectatorView = (props: SpectatorViewProps) => {
  loadPanelArt('spectator');
  return (
    <>
      <ChatLog
        clickAvatar={ignoreClick}
        isHidden={props.controls.preferences.hasHiddenBubbles()}
        room={props.controls.room}
        preferences={props.controls.preferences.preferences}
        rewordings={props.controls.contributions.chatRewordings}
        view={props.controls.view}
      />
      <OpenWiredRoom controls={props.controls} />
      <div class={styles['frame']} />
    </>
  );
};
