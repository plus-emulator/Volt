import type { ForumMessage } from '@volt/world';
import { Loading } from 'solid-js';
import { describeMoment } from '../describe-moment.ts';
import type { RoomView } from '../room-view.ts';
import { SpeakerFace } from '../speaker-face/speaker-face.tsx';
import styles from './message-row.module.css';

interface MessageHeaderProps {
  readonly message: ForumMessage;
  readonly loadPortrait: RoomView['loadPortrait'];
  readonly onOpenProfile: (accountId: number) => void;
}

export const MessageHeader = (props: MessageHeaderProps) => (
  <header class={styles['header']}>
    <button
      class={styles['author']}
      type="button"
      title={`Messages: ${props.message.authorMessageCount}`}
      onClick={() => props.onOpenProfile(props.message.authorId)}
    >
      <span class={styles['face']}>
        <Loading>
          <SpeakerFace
            speaker={{ figure: props.message.authorFigure, kind: 'player' }}
            loadPortrait={props.loadPortrait}
          />
        </Loading>
      </span>
      <b class={styles['name']}>{props.message.authorName}</b>
    </button>
    <span class={styles['time']}>
      #{props.message.position + 1} · {describeMoment(props.message.sentAt)}
    </span>
  </header>
);
