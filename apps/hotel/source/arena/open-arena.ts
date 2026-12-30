import type { Arena, LobStyle, PointedContestant } from '@volt/interface';
import type { HotelSession } from '@volt/session';
import type { Player, Snowstorm, SoundCues } from '@volt/world';
import { createSignal } from 'solid-js';
import type { ArtSources } from '../room-art.ts';
import { ArenaPlayback } from './arena-playback.ts';
import { followArenaPointer } from './arena-pointer.ts';
import { ArenaSounds } from './arena-sounds.ts';
import { ArenaStage } from './arena-stage.ts';
import { ContestantControl } from './contestant-control.ts';
import { MatchRunner } from './match-runner.ts';
import { createMatchStatus } from './match-status.ts';

interface ArenaSources {
  readonly artSources: ArtSources;
  readonly commands: HotelSession['panelCommands']['contestant'];
  readonly imageUrl: string;
  readonly player: Player;
  readonly snowstorm: Snowstorm;
  readonly soundCues: SoundCues;
}

const followMatch = ({ commands, snowstorm, soundCues }: ArenaSources, stage: ArenaStage, ownPlayerId: number) => {
  const { followNews, followState, status } = createMatchStatus(ownPlayerId);
  const sounds = new ArenaSounds(soundCues);
  const playback = new ArenaPlayback((state, startedAt) => {
    stage.arenaRoom.show(state, startedAt);
    sounds.follow(state);
    followState(state);
  });
  const runner = new MatchRunner({
    plan: stage.plan,
    onRun: (states) => playback.add(states),
    onRestore: (state) => playback.restart(state),
    requestState: commands.requestState,
  });
  const control = new ContestantControl({ commands, ownPlayerId, runner, stage });
  const stopFeed = snowstorm.feed.subscribe((news) => {
    followNews(news);
    sounds.announce(news);
    runner.follow(news);
    control.keepMaking();
  });
  const stop = (): void => {
    stopFeed();
    playback.stop();
    sounds.stop();
  };
  return { control, status, stop };
};

export const openArena = async (container: Element, sources: ArenaSources): Promise<Arena> => {
  const { arena } = sources.snowstorm;
  if (!arena) throw new Error('No arena is open');
  const ownPlayerId = sources.player.details?.id ?? 0;
  const stage = new ArenaStage({ ...sources, arena, ownPlayerId });
  const { control, status, stop } = followMatch(sources, stage, ownPlayerId);
  const [pointed, setPointed] = createSignal<PointedContestant>();
  const [chosenLob, chooseLob] = createSignal<LobStyle>();
  const takeChosenLob = (): LobStyle | undefined => {
    const lob = chosenLob();
    chooseLob(undefined);
    return lob;
  };
  followArenaPointer({ control, stage, takeChosenLob, onPoint: setPointed });
  stage.attachTo(container);
  await stage.load();
  sources.commands.reportLoaded();
  return {
    status,
    pointed,
    chosenLob,
    chooseLob,
    followContestant: stage.roomCanvas.followers.followAvatar,
    holdSnowball: control.holdSnowball,
    close: () => {
      stop();
      stage.close();
    },
  };
};
