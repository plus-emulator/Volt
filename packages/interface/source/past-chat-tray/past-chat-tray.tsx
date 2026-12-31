import { createEffect } from 'solid-js';
import type { PanelToggles } from '../hotel-panels/panel-names.ts';
import { loadPanelArt } from '../panel-art.ts';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import { dragToScroll } from './drag-to-scroll.ts';
import { PastChatLines, type PastChatLinesProps } from './past-chat-lines.tsx';
import styles from './past-chat-tray.module.css';

export interface PastChatTrayProps extends PanelToggles, PastChatLinesProps {}

export const PastChatTray = (props: PastChatTrayProps) => {
  loadPanelArt('past-chat');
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
          dragToScroll(element);
        }}
        class={[styles['lines'], scrollStyles['thin']]}
      >
        <PastChatLines {...props} isOpen={isOpen()} />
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
