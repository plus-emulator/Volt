import type { RoomQueue } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './room-queue-window.module.css';

interface RoomQueueWindowProps {
  readonly controls: Pick<HotelControls, 'navigator' | 'openPanel'>;
  readonly isSpectating: boolean;
  readonly queue: RoomQueue;
}

const QUEUE_RULES: WindowRules = { size: [229, 'auto'], place: [47, 33], margins: [33, 6, 5] };

const PLACE_TEXTS: Readonly<Record<RoomQueue['line'], Readonly<Record<'plain' | 'club', WindowTextKey>>>> = {
  visitors: { plain: 'room.queue.position', club: 'room.queue.position.hc' },
  spectators: { plain: 'room.queue.spectator.position', club: 'room.queue.spectator.position.hc' },
};

export const RoomQueueWindow = (props: RoomQueueWindowProps) => {
  const readText = useWindowTexts();
  const { commands, leaveRoom } = props.controls.navigator;
  const placeKey = () => PLACE_TEXTS[props.queue.line][props.queue.isClubPlace ? 'club' : 'plain'];
  const isAwayFromVisitors = () => props.isSpectating || props.queue.line === 'spectators';
  return (
    <Panel title={readText('room.queue.title')} rules={QUEUE_RULES} onClose={leaveRoom}>
      <div class={styles['queue']}>
        <output class={styles['position']}>{readText(placeKey(), { position: props.queue.place })}</output>
        <PushButton onPress={leaveRoom}>{readText('room.queue.button.exit')}</PushButton>
        <Show when={isAwayFromVisitors()}>
          <PushButton onPress={() => commands.changeQueue('visitors')}>{readText('room.queue.back')}</PushButton>
        </Show>
        <Show when={!isAwayFromVisitors() && props.queue.canWatch}>
          <PushButton onPress={() => commands.changeQueue('spectators')}>
            {readText('room.queue.spectatormode')}
          </PushButton>
        </Show>
        <Show when={!props.queue.isClubPlace}>
          <LinkButton onPress={() => props.controls.openPanel('club')}>{readText('room.queue.link')}</LinkButton>
        </Show>
      </div>
    </Panel>
  );
};
