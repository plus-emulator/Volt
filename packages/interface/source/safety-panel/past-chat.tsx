import type { PastSpeech } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { asSpeech, findMoment, listPastLines, type PastLine } from '../past-lines/past-lines.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { TargetButtons } from '../target-buttons/target-buttons.tsx';
import { TextField } from '../text-field/text-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './safety-panel.module.css';

interface PastChatProps {
  readonly controls: Pick<HotelControls, 'contributions' | 'player' | 'safety'>;
}

const ROW_HEIGHT = 48;

const PastRoom = (props: { readonly entry: PastLine }) => (
  <div class={[styles['row'], styles['entered']]}>
    <time>{describeMoment(findMoment(props.entry))}</time>
    <span class={styles['words']}>{'name' in props.entry ? props.entry.name : ''}</span>
  </div>
);

export const PastChat = (props: PastChatProps) => {
  const readText = useWindowTexts();
  const [query, setQuery] = createSignal('');
  const speeches = followSource(props.controls.safety.chatHistory, (history) => history.speeches);
  const roomEntries = followSource(props.controls.safety.chatHistory, (history) => history.roomEntries);
  const foundSpeeches = createMemo(() => {
    const wanted = query().trim().toLowerCase();
    const found = speeches().filter(({ speaker, text }) => `${speaker.name}: ${text}`.toLowerCase().includes(wanted));
    return listPastLines(found, wanted === '' ? roomEntries() : []).toReversed();
  });
  const canReport = ({ speaker }: PastSpeech): boolean =>
    speaker.kind === 'player' && speaker.accountId !== props.controls.player.details?.id;
  const report = ({ id, roomId, speaker: { accountId, name } }: PastSpeech): void =>
    props.controls.safety.reportWindow.open({ kind: 'player', accountId, name, roomId, speechId: id });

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
                    <TargetButtons buttons={props.controls.contributions.buttons.pastSpeech} target={speech()} />
                    <Show when={canReport(speech())}>
                      <PushButton label={`Report ${speech().speaker.name}`} onPress={() => report(speech())}>
                        {readText('infostand.button.report')}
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
