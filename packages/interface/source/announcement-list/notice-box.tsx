import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { loadPanelArt } from '../panel-art.ts';
import cornerStyles from '../pixel-corners/pixel-corners.module.css';
import styles from './notice-box.module.css';
import { NoticePlace, type NoticePlaceProps } from './notice-place.tsx';

interface NoticeBoxProps extends NoticePlaceProps {
  readonly message: string;
  readonly imageUrl: string | undefined;
  readonly picture?: SolidElement;
  readonly onPress: (() => void) | undefined;
}

const SHOWN_MILLISECONDS = 16_000;

export const NoticeBox = (props: NoticeBoxProps) => {
  const [hasPicture, setHasPicture] = createSignal(() => props.imageUrl !== undefined);
  loadPanelArt('notices');
  return (
    <NoticePlace shownMilliseconds={SHOWN_MILLISECONDS} isCrowdedOut={props.isCrowdedOut} onFade={props.onFade}>
      {(leave) => (
        <button
          class={[styles['notice'], cornerStyles['cut']]}
          data-part="side-card"
          type="button"
          onClick={() => {
            props.onPress?.();
            leave('faded');
          }}
        >
          <span class={styles['picture']}>
            <Show when={hasPicture()} fallback={props.picture ?? <ArtIcon name="notice" title="" />}>
              <img src={props.imageUrl} alt="" onError={() => setHasPicture(false)} />
            </Show>
          </span>
          {props.message.replaceAll('<br>', '\n')}
        </button>
      )}
    </NoticePlace>
  );
};
