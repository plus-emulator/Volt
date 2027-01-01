import type { Avatar } from '@volt/world';
import { createMemo } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import styles from './start-panel.module.css';
import type { StaffWindowProps } from './staff-window-props.ts';
import { openStaffWindow } from './open-staff-window.ts';

const START_PANEL_RULES: WindowRules = { size: [170, 170], place: [120, 64] };

export const StartPanel = (props: StaffWindowProps) => {
  const { loadCommands, windows } = props.controls.staff;
  const roomId = followSource(props.controls.room, ({ visit }) => (visit.phase === 'inside' ? visit.roomId : 0));
  const player = createMemo<Avatar | undefined>((lastChosen) => {
    const avatar = props.controls.selection.avatar();
    return avatar?.kind === 'player' ? avatar : lastChosen;
  });
  return (
    <Panel title="Mod Tools" frame="illumina" rules={START_PANEL_RULES} onClose={() => windows.closeWindow('start')}>
      <div class={styles['tools']} onPointerEnter={loadCommands}>
        <button
          class={styles['tool']}
          type="button"
          disabled={roomId() === 0}
          onClick={() => openStaffWindow(props.controls.staff, 'room', roomId())}
        >
          <ArtIcon name="staff-room" title="" />
          Room tool for this room
        </button>
        <button
          class={styles['tool']}
          type="button"
          disabled={roomId() === 0}
          onClick={() => openStaffWindow(props.controls.staff, 'roomChat', roomId())}
        >
          <ArtIcon name="staff-chat" title="" />
          Chatlog for this room
        </button>
        <button
          class={styles['tool']}
          type="button"
          disabled={!player()}
          onClick={() => {
            const shown = player();
            if (shown) openStaffWindow(props.controls.staff, 'player', shown.accountId);
          }}
        >
          <ArtIcon name="staff-player" title="" />
          User info: {player()?.name}
        </button>
        <button class={styles['tool']} type="button" onClick={() => windows.open({ kind: 'reports' })}>
          <ArtIcon name="staff-reports" title="" />
          Ticket browser
        </button>
      </div>
    </Panel>
  );
};
