import type { SnowstormLobby } from '@volt/world';
import { For, Show } from 'solid-js';
import { createCountdown } from '../create-countdown.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { TeamPlace } from '../team-place/team-place.tsx';
import styles from './lobby-page.module.css';

interface LobbyPageProps {
  readonly lobby: SnowstormLobby;
  readonly controls: SnowstormControls;
}

const describeWaiting = ({ queuePosition }: SnowstormLobby, secondsLeft: number): string => {
  if (queuePosition !== undefined) return `The arena is in use. Your place in the queue: ${queuePosition}`;
  if (secondsLeft > 0) return `${secondsLeft} ${secondsLeft === 1 ? 'second' : 'seconds'} until the storm!`;
  return 'Waiting for more players…';
};

const TEAMS = [1, 2];

export const LobbyPage = (props: LobbyPageProps) => {
  const secondsLeft = createCountdown(() => props.lobby.startsAt);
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
      <output class={styles['status']}>{describeWaiting(props.lobby, secondsLeft())}</output>
      <div class={styles['teams']}>
        <For each={TEAMS}>
          {(team) => (
            <ul class={styles['team']} aria-label={team === 1 ? 'Blue team' : 'Red team'}>
              <For each={listPlaces(team)} keyed={false}>
                {(player) => (
                  <li>
                    <Show
                      when={player()}
                      fallback={<TeamPlace team={undefined} loadPortrait={props.controls.loadPortrait} />}
                    >
                      {(member) => (
                        <TeamPlace team={team} member={member()} loadPortrait={props.controls.loadPortrait} />
                      )}
                    </Show>
                  </li>
                )}
              </For>
            </ul>
          )}
        </For>
      </div>
      <div class={styles['leave']}>
        <LinkButton onPress={props.controls.commands.leave}>Cancel</LinkButton>
      </div>
    </>
  );
};
