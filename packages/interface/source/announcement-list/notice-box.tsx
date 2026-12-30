import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import styles from './notice-box.module.css';
import { NoticePlace, type NoticePlaceProps } from './notice-place.tsx';

export interface NoticeDescription {
  readonly message: string;
  readonly imageUrl?: string;
  readonly figure?: string;
  readonly onPress?: () => void;
}

interface NoticeBoxProps extends NoticePlaceProps {
  readonly notice: NoticeDescription;
}

const SHOWN_MILLISECONDS = 16_000;

export const NoticeBox = (props: NoticeBoxProps) => {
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
            <Show when={props.notice.imageUrl} fallback={<ArtIcon name="notice" title="" />}>
              {(imageUrl) => <img src={imageUrl()} alt="" />}
            </Show>
          </span>
          {props.notice.message}
        </button>
      )}
    </NoticePlace>
  );
};
