import type { SnowstormLobby } from '@volt/world';
import { For, Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { TeamPlace } from '../team-place/team-place.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './lobby-page.module.css';

interface LobbyPageProps {
  readonly lobby: SnowstormLobby;
  readonly controls: SnowstormControls;
}

const TEAMS = [1, 2];

export const LobbyPage = (props: LobbyPageProps) => {
  loadPanelArt('snowstorm-lobby');
  const readText = useWindowTexts();
  const secondsLeft = createCountdown(() => props.lobby.startsAt);
  const describeWaiting = (): string => {
    const { queuePosition: position } = props.lobby;
    if (position !== undefined) return readText('snowwar.lobby_arena_queue_position', { position });
    if (secondsLeft() > 0) return readText('snowwar.lobby_game_start_countdown', { seconds: secondsLeft() });
    return readText('snowwar.lobby_waiting_for_more_players');
  };
  const listPlaces = (team: number) => {
    const members = props.lobby.players.filter((player) => player.team === team);
    return Array.from({ length: props.lobby.capacity / TEAMS.length }, (_place, position) => members[position]);
  };
  return (
    <>
      <figure class={styles['arena']}>
        <div class={styles['picture']} style={{ '--picture': `var(--icon-arena-${props.lobby.arenaNumber})` }} />
        <figcaption>{props.lobby.arenaName}</figcaption>
      </figure>
      <output class={styles['status']}>{describeWaiting()}</output>
      <div class={styles['teams']}>
        <For each={TEAMS}>
          {(team) => (
            <ul class={styles['team']} aria-label={team === 1 ? 'Blue team' : 'Red team'}>
              <For each={listPlaces(team)} keyed={false}>
                {(player) => (
                  <li>
                    <Show when={player()} fallback={<TeamPlace team={undefined} />}>
                      {(member) => <TeamPlace team={team} member={member()} />}
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          )}
        </For>
      </div>
      <div class={styles['leave']}>
        <LinkButton onPress={props.controls.commands.leave}>{readText('cancel')}</LinkButton>
      </div>
    </>
  );
};
