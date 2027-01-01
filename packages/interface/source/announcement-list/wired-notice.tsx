import { Show } from 'solid-js';
import type { WiredRoomControls } from '../wired-room-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { NoticePlace, type NoticePlaceProps } from './notice-place.tsx';
import { PauseButton } from './pause-button.tsx';
import styles from './wired-notice.module.css';

export interface WiredNoticeTiming {
  readonly shownMilliseconds?: number;
  readonly isPausable?: boolean;
  readonly isIgnored?: boolean;
}

interface WiredNoticeProps extends NoticePlaceProps {
  readonly message: string;
  readonly timing: WiredNoticeTiming;
  readonly controls: WiredRoomControls;
}

export const WiredNotice = (props: WiredNoticeProps) => {
  const readText = useWindowTexts();
  loadPanelArt('notices');
  const Words = () => (
    <>
      <span class={styles['title']}>{readText('product.type.wired')}</span>
      {props.timing.isIgnored && `${readText('notification.click_settings_ignored')} `}
      {props.message}
    </>
  );
  return (
    <NoticePlace
      shownMilliseconds={props.timing.shownMilliseconds}
      isCrowdedOut={props.isCrowdedOut}
      onFade={props.onFade}
    >
      {(leave) => (
        <Show
          when={props.timing.isPausable}
          fallback={
            <button class={styles['notice']} data-look="wired" type="button" onClick={() => leave('faded')}>
              <Words />
            </button>
          }
        >
          <span class={styles['notice']} data-look="wired">
            <Words />
            <PauseButton controls={props.controls} onEnd={() => leave('faded')} />
          </span>
        </Show>
      )}
    </NoticePlace>
  );
};
