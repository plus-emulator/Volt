import { createEffect } from 'solid-js';
import { describeChatDisplay } from '../chat-log/describe-chat-display.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import type { PanelToggles } from '../panel-names.ts';
import { loadPanelArt } from '../panel-art.ts';
import scrollStyles from '../thin-scrollbar/thin-scrollbar.module.css';
import touchStyles from '../touch-area/touch-area.module.css';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { dragToScroll } from './drag-to-scroll.ts';
import { PastChatLines } from './past-chat-lines.tsx';
import styles from './past-chat-tray.module.css';

export interface PastChatTrayProps extends PanelToggles {
  readonly controls: Pick<
    HotelControls,
    'clickAvatar' | 'contributions' | 'moderation' | 'player' | 'preferences' | 'room' | 'safety'
  >;
}

export const PastChatTray = (props: PastChatTrayProps) => {
  loadPanelArt('past-chat');
  const readText = useFirstRoomTexts();
  const isOpen = (): boolean => props.openPanels.has('past-chat');
  const display = followSource(props.controls.preferences.preferences, ({ chatDisplay }) => chatDisplay);
  let list: HTMLDivElement | undefined;
  createEffect(isOpen, (hasOpened) => {
    const viewport = list?.firstElementChild;
    if (hasOpened && viewport) viewport.scrollTo(0, viewport.scrollHeight);
  });

  return (
    <aside
      class={styles['tray']}
      aria-label={readText('room.chathistory.button.text')}
      data-open={isOpen() ? '' : undefined}
      style={describeChatDisplay(display())}
    >
      <div
        ref={(element) => {
          list = element;
          dragToScroll(element);
        }}
        class={[styles['lines'], scrollStyles['thin']]}
      >
        <PastChatLines controls={props.controls} isOpen={isOpen()} />
      </div>
      <div class={styles['bar']}>
        <button
          type="button"
          class={[touchStyles['wide'], styles['handle']]}
          aria-label="Close chat history"
          onClick={() => props.onToggle('past-chat')}
        />
      </div>
    </aside>
  );
};
