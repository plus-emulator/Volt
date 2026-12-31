import type { OpenArena } from '@volt/world';
import { For, Show, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { SnowWheel } from '../snow-wheel/snow-wheel.tsx';
import type { SnowstormControls } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './arena-loading.module.css';
import { ContestantRow } from './contestant-row.tsx';
import { LeaveLink } from './leave-link.tsx';
import { MatchFrame } from './match-frame.tsx';
import { SkillStars } from './skill-stars.tsx';
import { sortBySkill } from './sort-by-skill.ts';

interface ArenaLoadingProps {
  readonly arena: OpenArena;
  readonly controls: SnowstormControls;
}

const BLUE_TEAM = 1;
const PREVIEWED_ARENAS = new Set([8, 9, 10, 11, 12]);

const ArenaPreview = (props: { readonly arenaNumber: number }) => {
  const artName = untrack(() => `arena-preview-${props.arenaNumber}`);
  loadPanelArt(artName);
  return <ArtIcon name={artName} title="" />;
};

interface WaitingArenaProps {
  readonly arena: OpenArena;
  readonly isEveryoneReady: boolean;
  readonly onLeave: () => void;
}

const WaitingArena = (props: WaitingArenaProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['waiting']}>
      <strong class={styles['status']}>
        {readText(props.isEveryoneReady ? 'snowwar.loading_arena' : 'snowwar.waiting_players')}
      </strong>
      <span class={styles['preview']}>
        <Show when={PREVIEWED_ARENAS.has(props.arena.plan.arenaNumber)}>
          <ArenaPreview arenaNumber={props.arena.plan.arenaNumber} />
        </Show>
      </span>
      <b class={styles['name']}>{props.arena.name}</b>
      <span class={styles['wheel']}>
        <Show when={props.isEveryoneReady}>
          <SnowWheel />
        </Show>
      </span>
      <LeaveLink onLeave={props.onLeave} />
    </div>
  );
};

export const ArenaLoading = (props: ArenaLoadingProps) => {
  const { commands, player: account, snowstorm } = props.controls;
  const readText = useWindowTexts();
  const lobbyPlayers = followSource(snowstorm, ({ lobby }) => lobby?.players);
  const findLobbyPlayer = (playerId: number) => lobbyPlayers()?.find((player) => player.playerId === playerId);
  const isReady = (playerId: number): boolean => props.arena.readyPlayerIds.has(playerId);
  const isEveryoneReady = () => props.arena.players.every(({ playerId }) => isReady(playerId));
  const listMembers = (shownTeam: number) =>
    sortBySkill(
      props.arena.players
        .filter(({ team }) => team === shownTeam)
        .map((player) => ({ ...player, level: findLobbyPlayer(player.playerId)?.level ?? 0 })),
    );
  return (
    <MatchFrame
      title={readText('snowwar.loading.title')}
      titleTeam={BLUE_TEAM}
      listTeam={(team) => (
        <For each={listMembers(team)} keyed={({ playerId }) => playerId}>
          {(player) => (
            <ContestantRow
              member={player()}
              isMarked={player().playerId === account.details?.id}
              controls={props.controls}
              score={
                <Show when={!isReady(player().playerId)}>
                  <SnowWheel />
                </Show>
              }
            >
              <Show when={findLobbyPlayer(player().playerId)}>{(shown) => <SkillStars player={shown()} />}</Show>
            </ContestantRow>
          )}
        </For>
      )}
    >
      <WaitingArena arena={props.arena} isEveryoneReady={isEveryoneReady()} onLeave={commands.leave} />
    </MatchFrame>
  );
};
