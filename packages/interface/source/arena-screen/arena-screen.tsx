import type { TeamMember } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { JoiningRefusal } from '../joining-refusal/joining-refusal.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import type { Arena } from '../snowstorm-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ArenaChat } from './arena-chat.tsx';
import { ArenaLoading } from './arena-loading.tsx';
import styles from './arena-screen.module.css';
import { LeaveButton } from './leave-button.tsx';
import { MatchBoard } from './match-board.tsx';
import { MatchResultCard } from './match-result-card.tsx';
import { RematchLobby } from './rematch-lobby.tsx';

interface ArenaScreenProps {
  readonly controls: Pick<
    HotelControls,
    'catalogue' | 'friends' | 'locateImage' | 'player' | 'preferences' | 'purse' | 'snowstorm'
  >;
}

interface ArenaStageProps extends ArenaScreenProps {
  readonly isPlaying: boolean;
}

const ArenaStage = (props: ArenaStageProps) => {
  const { openArena } = props.controls.snowstorm;
  const readText = useWindowTexts();
  const [stage, setStage] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [arena, setArena] = createSignal<Arena>();
  const [hasFailed, setHasFailed] = createSignal(false);
  const open = async (container: Element): Promise<Arena | undefined> => {
    try {
      const opened = await openArena(container);
      setArena(opened);
      return opened;
    } catch (error) {
      reportError(error);
      setHasFailed(true);
      return undefined;
    }
  };

  onSettled(() => {
    const element = stage();
    const opening = element && open(element);
    return () => {
      void opening?.then((opened) => opened?.close());
    };
  });

  return (
    <>
      <div ref={setStage} class={styles['stage']} />
      <Show when={props.isPlaying && arena()}>{(played) => <MatchBoard arena={played()} {...props} />}</Show>
      <Show when={hasFailed()}>
        <PlainAlert text={readText('snowwar.error.generic')} onClose={() => setHasFailed(false)} />
      </Show>
    </>
  );
};

export const ArenaScreen = (props: ArenaScreenProps) => {
  const { commands, snowstorm } = props.controls.snowstorm;
  loadPanelArt('snowstorm', 'snowstorm-arena');
  const opened = followSource(snowstorm, (source) => source.arena);
  const result = followSource(snowstorm, (source) => source.result);
  const rematchLobby = followSource(snowstorm, ({ arena: running, lobby }) => (running ? undefined : lobby));
  const [askedFriend, setAskedFriend] = createSignal<TeamMember>();
  const isPlaying = () => opened()?.isLoading === false;
  return (
    <section class={styles['screen']} aria-label="SnowStorm">
      <Show when={opened()?.plan} keyed>
        <ArenaStage controls={props.controls} isPlaying={isPlaying()} />
      </Show>
      <Show when={opened()?.isLoading && opened()}>
        {(loading) => <ArenaLoading arena={loading()} controls={props.controls} />}
      </Show>
      <Show when={isPlaying()}>
        <LeaveButton onLeave={commands.leave} />
      </Show>
      <Show when={result()}>
        {(shown) => <MatchResultCard result={shown()} controls={props.controls} onAskFriend={setAskedFriend} />}
      </Show>
      <Show when={rematchLobby()}>
        {(lobby) => <RematchLobby lobby={lobby()} controls={props.controls.snowstorm} />}
      </Show>
      <Show when={opened()?.isLoading !== true}>
        <ArenaChat controls={props.controls} askedFriend={askedFriend()} />
      </Show>
      <JoiningRefusal snowstorm={snowstorm} />
    </section>
  );
};
