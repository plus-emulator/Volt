import type { ForumMessage } from '@volt/world';
import { Loading } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './message-row.module.css';

interface MessageAuthorProps {
  readonly message: ForumMessage;
  readonly onOpenProfile: (accountId: number) => void;
}

export const MessageAuthor = (props: MessageAuthorProps) => {
  const readText = useWindowTexts();
  return (
    <button class={styles['author']} type="button" onClick={() => props.onOpenProfile(props.message.authorId)}>
      <b class={styles['name']}>{props.message.authorName}</b>
      <span class={styles['count']}>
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
