import type { Player } from '@volt/world';
import { createEffect, createMemo, Show, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { ModerationControls } from '../moderation-controls.ts';
import { asSpeech, listPastLines, type PastLine } from '../past-lines/past-lines.ts';
import type { SafetyControls } from '../safety-controls.ts';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import { clickSpeaker, type SpeakerClicks } from '../click-speaker.ts';
import { createIgnoring } from './create-ignoring.ts';
import { IgnoreButton } from './ignore-button.tsx';
import { IgnoreQuestion } from './ignore-question.tsx';
import { PastChatLine } from './past-chat-line.tsx';

export interface PastChatLinesProps extends SpeakerClicks {
  readonly moderation: ModerationControls;
  readonly player: Player;
  readonly safety: SafetyControls;
}

const LIKELY_LINE_HEIGHT = 22;
const SPACE_UNDER_LINES = 100;

export const PastChatLines = (props: PastChatLinesProps & { readonly isOpen: boolean }) => {
  const speeches = followSource(props.safety.chatHistory, (history) => history.speeches);
  const roomEntries = followSource(props.safety.chatHistory, (history) => history.roomEntries);
  const lines = createMemo<readonly PastLine[]>((shown) =>
    props.isOpen ? listPastLines(speeches(), roomEntries()) : (shown ?? []),
  );
  const isOwn = (line: PastLine | undefined): boolean =>
    line !== undefined && asSpeech(line)?.speaker.accountId === props.player.details?.id;

  const { chosen, choose, isAsking, ask, forget } = createIgnoring(untrack(() => props.player));
  const press = (line: PastLine): void => {
    const speech = asSpeech(line);
    if (speech) clickSpeaker(props, speech.speaker);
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
        firstPosition={lines().length - 1}
        likelyRowHeight={LIKELY_LINE_HEIGHT}
        spaceAfter={SPACE_UNDER_LINES}
        isLastRowOwn={isOwn(lines().at(-1))}
        keyOf={(position) => lines()[position]}
      >
        {(position) => (
          <Show when={lines()[position]}>
            {(entry) => (
              <PastChatLine entry={entry()} onPress={() => press(entry())}>
                <Show when={chosen() === entry()}>
                  <IgnoreButton onPress={ask} />
                </Show>
              </PastChatLine>
            )}
          </Show>
        )}
      </VirtualList>
      <Show when={isAsking() && chosen()}>
        {(speech) => <IgnoreQuestion speaker={speech().speaker} onIgnore={props.moderation.ignore} onClose={forget} />}
      </Show>
    </>
  );
};
