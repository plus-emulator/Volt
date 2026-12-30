import { createSignal, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWording, type Wording } from '../window-texts.tsx';
import styles from './notice-box.module.css';
import { NoticePlace, type NoticePlaceProps } from './notice-place.tsx';

export interface NoticeDescription {
  readonly message: Wording;
  readonly imageUrl?: string;
  readonly figure?: string;
  readonly onPress?: () => void;
}

interface NoticeBoxProps extends NoticePlaceProps {
  readonly notice: NoticeDescription;
}

const SHOWN_MILLISECONDS = 16_000;

export const NoticeBox = (props: NoticeBoxProps) => {
  const write = useWording();
  const [hasPicture, setHasPicture] = createSignal(() => props.notice.imageUrl !== undefined);
  loadPanelArt('notices');
  return (
    <NoticePlace shownMilliseconds={SHOWN_MILLISECONDS} isCrowdedOut={props.isCrowdedOut} onFade={props.onFade}>
      {(leave) => (
        <button
          class={styles['notice']}
          type="button"
          onClick={() => {
            props.notice.onPress?.();
            leave('faded');
          }}
        >
          <span class={styles['picture']}>
            <Show when={hasPicture()} fallback={<ArtIcon name="notice" title="" />}>
              <img src={props.notice.imageUrl} alt="" onError={() => setHasPicture(false)} />
            </Show>
          </span>
          {write(props.notice.message).replaceAll('<br>', '\n')}
        </button>
      )}
    </NoticePlace>
  );
};
