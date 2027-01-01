import type { OpenArena } from '@volt/world';
import { Show, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { SnowWheel } from '../snow-wheel/snow-wheel.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import outlineStyles from '../outlined-text/outlined-text.module.css';
import styles from './arena-loading.module.css';
import { LeaveLink } from './leave-link.tsx';
import { MatchFrame } from './match-frame.tsx';
import { TeamList } from './team-list.tsx';
import { BLUE_TEAM } from './teams.ts';

interface ArenaLoadingProps {
  readonly arena: OpenArena;
  readonly controls: Pick<HotelControls, 'player' | 'snowstorm'>;
}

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
      <strong class={[styles['status'], outlineStyles['outlined']]}>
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
  const { player: account } = props.controls;
  const { commands, snowstorm } = props.controls.snowstorm;
  const readText = useWindowTexts();
  const lobbyPlayers = followSource(snowstorm, ({ lobby }) => lobby?.players);
  const findLobbyPlayer = (playerId: number) => lobbyPlayers()?.find((player) => player.playerId === playerId);
  const isReady = (playerId: number): boolean => props.arena.readyPlayerIds.has(playerId);
  const isEveryoneReady = () => props.arena.players.every(({ playerId }) => isReady(playerId));
  const contestants = () =>
    props.arena.players.map((player) => ({ ...player, skill: findLobbyPlayer(player.playerId) }));
  return (
    <MatchFrame
      title={readText('snowwar.loading.title')}
      titleTeam={BLUE_TEAM}
      listTeam={(team) => (
        <TeamList
          team={team}
          contestants={contestants()}
          controls={props.controls.snowstorm}
          markedId={account.details?.id}
          describeScore={(playerId) => (
            <Show when={!isReady(playerId)}>
              <SnowWheel />
            </Show>
          )}
        />
      )}
    >
      <WaitingArena arena={props.arena} isEveryoneReady={isEveryoneReady()} onLeave={commands.leave} />
    </MatchFrame>
  );
};
