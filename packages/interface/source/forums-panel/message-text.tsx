import { createMemo, For, Match, Switch } from 'solid-js';
import styles from './message-row.module.css';
import { splitBlocks, splitPieces, type TextPiece } from './split-message.ts';

const FormattedText = (props: { readonly pieces: readonly TextPiece[] }) => (
  <For each={props.pieces}>
    {({ mark, words }) => (
      <Switch fallback={words}>
        <Match when={mark === '@'}>
          <u>{words.slice(1)}</u>
        </Match>
        <Match when={mark === '*'}>
          {' '}
          <b>
            <FormattedText pieces={splitPieces(words.slice(1, -1))} />
          </b>{' '}
        </Match>
        <Match when={mark === '_'}>
          {' '}
          <i>
            <FormattedText pieces={splitPieces(words.slice(1, -1))} />
          </i>{' '}
        </Match>
      </Switch>
    )}
  </For>
);

export const MessageText = (props: { readonly text: string }) => {
  const blocks = createMemo(() => splitBlocks(props.text));
  return (
    <For each={blocks()}>
      {({ isQuote, pieces }) => (
        <p class={[styles['words'], isQuote && styles['quote']]}>
          <FormattedText pieces={pieces} />
        </p>
      )}
    </For>
  );
};
