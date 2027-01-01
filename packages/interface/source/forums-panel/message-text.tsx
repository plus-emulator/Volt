import { createMemo, type Element as SolidElement, For } from 'solid-js';
import styles from './message-row.module.css';
import { splitBlocks, splitPieces, type TextPiece } from './split-message.ts';

const formatPiece = ({ mark, words }: TextPiece): SolidElement => {
  if (mark === '@') return <u>{words.slice(1)}</u>;
  if (mark !== '*' && mark !== '_') return words;
  const innerWords = splitPieces(words.slice(1, -1)).map(formatPiece);
  return [' ', mark === '*' ? <b>{innerWords}</b> : <i>{innerWords}</i>, ' '];
};

export const MessageText = (props: { readonly text: string }) => {
  const blocks = createMemo(() => splitBlocks(props.text));
  return (
    <For each={blocks()}>
      {({ isQuote, pieces }) => <p class={[styles['words'], isQuote && styles['quote']]}>{pieces.map(formatPiece)}</p>}
    </For>
  );
};
