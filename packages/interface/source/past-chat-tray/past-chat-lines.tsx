import type { Player } from '@volt/world';
import { createEffect, createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { asSpeech, listPastLines, type PastLine } from '../past-lines/past-lines.ts';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import { clickSpeaker } from '../click-speaker.ts';
import { createIgnoring } from './create-ignoring.ts';
import { IgnoreButton } from './ignore-button.tsx';
import { IgnoreQuestion } from './ignore-question.tsx';
import { PastChatLine } from './past-chat-line.tsx';

interface PastChatLinesProps {
  readonly controls: Pick<HotelControls, 'clickAvatar' | 'contributions' | 'moderation' | 'player' | 'room' | 'safety'>;
  readonly isOpen: boolean;
}

const LIKELY_LINE_HEIGHT = 22;
const SPACE_UNDER_LINES = 100;

const isSpokenBy = ({ details }: Player, line: PastLine | undefined): boolean =>
  line !== undefined && asSpeech(line)?.speaker.accountId === details?.id;

export const PastChatLines = (props: PastChatLinesProps) => {
  const { contributions, moderation, player, safety } = props.controls;
  const speeches = followSource(safety.chatHistory, (history) => history.speeches);
  const roomEntries = followSource(safety.chatHistory, (history) => history.roomEntries);
  const lines = createMemo<readonly PastLine[]>((shown) =>
    props.isOpen ? listPastLines(speeches(), roomEntries()) : (shown ?? []),
  );
  const { chosen, choose, isAsking, ask, forget } = createIgnoring(player);
  const press = (line: PastLine): void => {
    const speech = asSpeech(line);
    if (speech) clickSpeaker(props.controls, speech.speaker);
    choose(line);
  };
  createEffect(
    () => props.isOpen,
    (isOpen) => {
      if (!isOpen) forget();
    },
  );

  return (
    <>
      <VirtualList
        count={lines().length}
        isFollowingEnd
        likelyRowHeight={LIKELY_LINE_HEIGHT}
        spaceAfter={SPACE_UNDER_LINES}
        isLastRowOwn={isSpokenBy(player, lines().at(-1))}
        keyOf={(position) => lines()[position]}
      >
        {(position) => (
          <Show when={lines()[position]}>
            {(entry) => (
              <PastChatLine entry={entry()} rewordings={contributions.chatRewordings} onPress={() => press(entry())}>
                <Show when={chosen() === entry()}>
                  <IgnoreButton onPress={ask} />
                </Show>
              </PastChatLine>
            )}
          </Show>
        )}
      </VirtualList>
      <Show when={isAsking() && chosen()}>
        {(speech) => <IgnoreQuestion speaker={speech().speaker} onIgnore={moderation.ignore} onClose={forget} />}
      </Show>
    </>
  );
};
