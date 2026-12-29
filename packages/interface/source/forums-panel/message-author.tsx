import type { ForumMessage } from '@volt/world';
import { Loading } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import type { ForumsPanelProps } from './forums-panel-props.ts';
import styles from './message-row.module.css';

interface MessageAuthorProps extends Pick<ForumsPanelProps, 'loadFigureImage' | 'onOpenProfile'> {
  readonly message: ForumMessage;
}

export const MessageAuthor = (props: MessageAuthorProps) => (
  <button class={styles['author']} type="button" onClick={() => props.onOpenProfile(props.message.authorId)}>
    <b class={styles['name']}>{props.message.authorName}</b>
    <span>Messages: {props.message.authorMessageCount}</span>
    <span class={styles['figure']}>
      <Loading>
        <FigureImage
          avatar={{ figure: props.message.authorFigure, kind: 'player' }}
          loadFigureImage={props.loadFigureImage}
        />
      </Loading>
    </span>
  </button>
);
