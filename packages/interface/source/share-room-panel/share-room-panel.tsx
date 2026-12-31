import { onSettled } from 'solid-js';
import { copyText } from '../copy-text.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { RoomPicture } from '../room-picture/room-picture.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './share-room-panel.module.css';

interface ShareRoomPanelProps {
  readonly roomId: number;
  readonly onClose: () => void;
}

export const ShareRoomPanel = (props: ShareRoomPanelProps) => {
  loadPanelArt('room-summary');
  const readText = useWindowTexts();
  const readFirstRoomText = useFirstRoomTexts();
  const link = () => `${location.origin}${location.pathname}?room=${props.roomId}`;
  onSettled(() => copyText(link()));
  return (
    <Panel title={readText('navigator.embed.title')} rules={{ place: 'center' }} onClose={props.onClose}>
      <div class={styles['share']}>
        <div class={styles['picture']}>
          <RoomPicture roomId={props.roomId} />
        </div>
        <div class={styles['words']}>
          <h3 class={styles['headline']}>{readText('navigator.embed.headline')}</h3>
          <p class={styles['text']}>{readText('navigator.embed.info')}</p>
          <a class={styles['link']} href={link()}>
            {link()}
          </a>
          <p class={styles['text']}>{readText('navigator.embed.direct.info')}</p>
          <input
            class={styles['field']}
            type="text"
            readonly
            aria-label={readFirstRoomText('navigator.embed.caption')}
            value={link()}
            onFocus={(event) => event.currentTarget.select()}
          />
        </div>
      </div>
    </Panel>
  );
};
