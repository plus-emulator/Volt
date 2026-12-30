import type { ForumMessage } from '@volt/world';
import { Loading } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import type { ForumsPanelProps } from './forums-panel-props.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './message-row.module.css';

interface MessageAuthorProps extends Pick<ForumsPanelProps, 'onOpenProfile'> {
  readonly message: ForumMessage;
}

export const MessageAuthor = (props: MessageAuthorProps) => {
  const readText = useWindowTexts();
  return (
    <button class={styles['author']} type="button" onClick={() => props.onOpenProfile(props.message.authorId)}>
      <b class={styles['name']}>{props.message.authorName}</b>
      <span>
        {props.message.authorMessageCount} {readText('messageboard.messages')}
      </span>
      <span class={styles['figure']}>
        <Loading>
          <FigureImage avatar={{ figure: props.message.authorFigure, kind: 'player' }} />
        </Loading>
      </span>
    </button>
  );
};
