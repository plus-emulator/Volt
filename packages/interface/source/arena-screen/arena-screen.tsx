import { createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { Arena, SnowstormControls } from '../snowstorm-controls.ts';
import { ArenaChat } from './arena-chat.tsx';
import { ArenaLoading } from './arena-loading.tsx';
import styles from './arena-screen.module.css';
import { LeaveButton } from './leave-button.tsx';
import { MatchBoard } from './match-board.tsx';
import { MatchResultCard } from './match-result-card.tsx';

interface ArenaScreenProps {
  readonly controls: SnowstormControls;
}

export const ArenaScreen = (props: ArenaScreenProps) => {
  const { commands, openArena, snowstorm } = props.controls;
  loadPanelArt('snowstorm');
  const [stage, setStage] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const [arena, setArena] = createSignal<Arena>();
  const opened = followSource(snowstorm, (source) => source.arena);
  const result = followSource(snowstorm, (source) => source.result);
  const playedArena = () => (opened()?.isLoading === false ? arena() : undefined);

  onSettled(() => {
    const element = stage();
    const opening = element && openArena(element);
    void opening?.then(setArena);
    return () => {
      void opening?.then(({ close }) => close());
    };
  });

  return (
    <section class={styles['screen']} aria-label="SnowStorm">
      <div ref={setStage} class={styles['stage']} />
      <Show when={opened()?.isLoading && opened()}>
        {(loading) => <ArenaLoading arena={loading()} loadPortrait={props.controls.loadPortrait} />}
      </Show>
      <Show when={opened()}>
        <LeaveButton onLeave={commands.leave} />
      </Show>
      <Show when={playedArena()}>{(played) => <MatchBoard arena={played()} controls={props.controls} />}</Show>
      <Show when={opened()?.isLoading === false}>
        <ArenaChat snowstorm={snowstorm} loadPortrait={props.controls.loadPortrait} onSay={commands.say} />
      </Show>
      <Show when={result()}>{(shown) => <MatchResultCard result={shown()} controls={props.controls} />}</Show>
    </section>
  );
};
