import type { SnowstormLobby } from '@volt/world';
import { For, Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { SnowWheel } from '../snow-wheel/snow-wheel.tsx';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import outlineStyles from '../outlined-text/outlined-text.module.css';
import styles from './lobby-page.module.css';

interface LobbyPageProps {
  readonly lobby: SnowstormLobby;
  readonly controls: SnowstormControls;
}

export const LobbyPage = (props: LobbyPageProps) => {
  const readText = useWindowTexts();
  const secondsLeft = createCountdown(() => props.lobby.startsAt);
  const describeWaiting = (): string => {
    const { queuePosition: position } = props.lobby;
    if (position !== undefined) return readText('snowwar.lobby_arena_queue_position', { position });
    if (props.lobby.startsAt !== undefined) {
      return readText('snowwar.lobby_game_start_countdown', { seconds: secondsLeft() });
    }
    return readText('snowwar.lobby_waiting_for_more_players');
  };
  const listPlaces = () =>
    Array.from({ length: props.lobby.capacity }, (_place, position) => props.lobby.players[position]);
  return (
    <div class={styles['lobby']}>
      <output class={[styles['status'], outlineStyles['outlined']]}>{describeWaiting()}</output>
      <ul class={styles['players']} aria-label="Players">
        <For each={listPlaces()} keyed={false}>
          {(player) => (
            <li class={styles['player']} title={player()?.name}>
              <Show when={player()} fallback={<SnowWheel />}>
                {(waiting) => <SpeakerFace speaker={{ figure: waiting().figure, kind: 'player' }} />}
              </Show>
            </li>
          )}
        </For>
      </ul>
      <div class={styles['leave']}>
        <LinkButton onPress={props.controls.commands.leave}>{readText('generic.cancel')}</LinkButton>
      </div>
    </div>
  );
};
