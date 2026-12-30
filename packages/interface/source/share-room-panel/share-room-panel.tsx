import { onSettled } from 'solid-js';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { Panel } from '../panel/panel.tsx';
import { RoomPicture } from '../room-picture/room-picture.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './share-room-panel.module.css';

interface ShareRoomPanelProps {
  readonly roomId: number;
  readonly onClose: () => void;
}

export const ShareRoomPanel = (props: ShareRoomPanelProps) => {
  const readText = useWindowTexts();
  const readFirstRoomText = useFirstRoomTexts();
  const link = () => `${location.origin}${location.pathname}?room=${props.roomId}`;
  onSettled(() => {
    void navigator.clipboard.writeText(link()).catch(() => undefined);
  });
  return (
    <Panel title={readText('navigator.embed.title')} onClose={props.onClose}>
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
          <p class={[styles['text'], styles['direct']]}>{readText('navigator.embed.direct.info')}</p>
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
