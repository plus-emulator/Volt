import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { NoticePlace, type NoticePlaceProps } from './notice-place.tsx';
import styles from './wired-notice.module.css';

interface WiredNoticeProps extends NoticePlaceProps {
  readonly message: string;
}

const SHOWN_MILLISECONDS = 3300;

export const WiredNotice = (props: WiredNoticeProps) => {
  const readText = useWindowTexts();
  loadPanelArt('notices');
  return (
    <NoticePlace shownMilliseconds={SHOWN_MILLISECONDS} isCrowdedOut={props.isCrowdedOut} onFade={props.onFade}>
      {(leave) => (
        <button class={styles['notice']} type="button" onClick={() => leave('faded')}>
          <span class={styles['title']}>{readText('product.type.wired')}</span>
          {props.message}
        </button>
      )}
    </NoticePlace>
  );
};
