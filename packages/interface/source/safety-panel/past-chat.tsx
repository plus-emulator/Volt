import type { PastSpeech, Player } from '@volt/world';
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

export const PastChat = (props: PastChatProps) => {
  const [query, setQuery] = createSignal('');
  const speeches = followSource(props.controls.chatHistory, (history) => history.speeches);
  const foundSpeeches = createMemo(() => {
    const wanted = query().trim().toLowerCase();
    return speeches()
      .filter(({ speaker, text }) => `${speaker.name}: ${text}`.toLowerCase().includes(wanted))
      .toReversed();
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
          </VirtualGrid>
        </Show>
      </div>
    </>
  );
};
