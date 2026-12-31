import type { Player } from '@volt/world';
import { createEffect, Show } from 'solid-js';
import { BubbleWords } from '../chat-bubble/bubble-words.tsx';
import { followSource } from '../follow-source.ts';
import type { PanelToggles } from '../hotel-panels/panel-names.ts';
import { loadPanelArt } from '../panel-art.ts';
import { asSpeech, findMoment, listPastLines, type PastLine } from '../past-lines/past-lines.ts';
import type { SafetyControls } from '../safety-controls.ts';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { VirtualList } from '../virtual-list/virtual-list.tsx';
import styles from './past-chat-tray.module.css';

export interface PastChatTrayProps extends PanelToggles {
  readonly safety: SafetyControls;
  readonly player: Player;
}

const LIKELY_LINE_HEIGHT = 22;

const CLOCK_FORMAT = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

const PastRoomLine = (props: { readonly entry: PastLine }) => (
  <p class={styles['room']}>{'name' in props.entry ? props.entry.name : ''}</p>
);

export const PastChatTray = (props: PastChatTrayProps) => {
  loadPanelArt('past-chat');
  const lines = followSource(props.safety.chatHistory, (history) =>
    listPastLines(history.speeches, history.roomEntries),
  );
  const isOwn = (line: PastLine | undefined): boolean =>
    line !== undefined && asSpeech(line)?.speaker.accountId === props.player.details?.id;

  const isOpen = (): boolean => props.openPanels.has('past-chat');
  let list: HTMLDivElement | undefined;
  createEffect(isOpen, (hasOpened) => {
    const viewport = list?.firstElementChild;
    if (hasOpened && viewport) viewport.scrollTo(0, viewport.scrollHeight);
  });

  return (
    <aside class={styles['tray']} aria-label="Chat history" data-open={isOpen() ? '' : undefined}>
      <div
        ref={(element) => {
          list = element;
        }}
        class={[styles['lines'], scrollStyles['thin']]}
      >
        <VirtualList
          count={lines().length}
          firstPosition={lines().length - 1}
          likelyRowHeight={LIKELY_LINE_HEIGHT}
          isLastRowOwn={isOwn(lines().at(-1))}
          keyOf={(position) => lines()[position]}
        >
          {(position) => (
            <Show when={lines()[position]}>
              {(line) => (
                <div class={styles['line']}>
                  <time class={styles['time']}>{CLOCK_FORMAT.format(findMoment(line()))}</time>
                  <Show when={asSpeech(line())} fallback={<PastRoomLine entry={line()} />}>
                    {(speech) => <BubbleWords speech={speech()} class={styles['bubble']} />}
                  </Show>
                </div>
              )}
            </Show>
          )}
        </VirtualList>
      </div>
      <div class={styles['bar']}>
        <button
          type="button"
          class={styles['handle']}
          aria-label="Close chat history"
          onClick={() => props.onToggle('past-chat')}
        />
      </div>
    </aside>
  );
};
