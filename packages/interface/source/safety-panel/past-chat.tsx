import type { PastSpeech, Player, RoomEntry } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { SafetyControls } from '../safety-controls.ts';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './safety-panel.module.css';

interface PastChatProps {
  readonly controls: SafetyControls;
  readonly player: Player;
}

const ROW_HEIGHT = 48;

type PastLine = PastSpeech | RoomEntry;

const asSpeech = (line: PastLine): PastSpeech | undefined => ('speaker' in line ? line : undefined);

const findMoment = (line: PastLine): number => ('spokenAt' in line ? line.spokenAt : line.enteredAt);

const PastRoom = (props: { readonly entry: PastLine }) => (
  <div class={[styles['row'], styles['entered']]}>
    <time>{describeMoment(findMoment(props.entry))}</time>
    <span class={styles['words']}>{'name' in props.entry ? props.entry.name : ''}</span>
  </div>
);

export const PastChat = (props: PastChatProps) => {
  const [query, setQuery] = createSignal('');
  const speeches = followSource(props.controls.chatHistory, (history) => history.speeches);
  const roomEntries = followSource(props.controls.chatHistory, (history) => history.roomEntries);
  const foundSpeeches = createMemo(() => {
    const wanted = query().trim().toLowerCase();
    const found = speeches().filter(({ speaker, text }) => `${speaker.name}: ${text}`.toLowerCase().includes(wanted));
    const entries = wanted === '' ? roomEntries() : [];
    return [...found, ...entries].toSorted((line, other) => findMoment(other) - findMoment(line));
  });
  const canReport = ({ speaker }: PastSpeech): boolean =>
    speaker.kind === 'player' && speaker.accountId !== props.player.details?.id;
  const report = ({ id, roomId, speaker: { accountId, name } }: PastSpeech): void =>
    props.controls.reports.start({ kind: 'player', accountId, name, roomId, speechId: id });

  return (
    <>
      <TextField type="search" label="Search a name or words" text={query()} onInput={setQuery} />
      <div class={styles['rows']}>
        <Show
          when={foundSpeeches().length > 0}
          fallback={query() === '' ? 'Nobody has said anything yet.' : 'No line has these words.'}
        >
          <VirtualGrid entries={foundSpeeches()} cellHeight={ROW_HEIGHT}>
            {(line) => (
              <Show when={asSpeech(line())} fallback={<PastRoom entry={line()} />}>
                {(speech) => (
                  <div class={styles['row']}>
                    <time>{describeMoment(speech().spokenAt)}</time>
                    <span class={[styles['words'], styles[speech().volume]]}>
                      <b>{speech().speaker.name}:</b> {speech().text}
                    </span>
                    <TargetButtons buttons={props.controls.buttons} target={speech()} />
                    <Show when={canReport(speech())}>
                      <PushButton label={`Report ${speech().speaker.name}`} onPress={() => report(speech())}>
                        Report
                      </PushButton>
                    </Show>
                  </div>
                )}
              </Show>
            )}
          </VirtualGrid>
        </Show>
      </div>
    </>
  );
};
