import { For, Match, Switch } from 'solid-js';
import styles from './message-row.module.css';
import { QUOTE_SIGN, splitLines } from './write-quote.ts';

interface MessageTextProps {
  readonly text: string;
}

const MARKED_WORDS = /(\*[^*]+\*|_[^_]+_)/;

const FormattedLine = (props: MessageTextProps) => (
  <For each={props.text.split(MARKED_WORDS)}>
    {(words) => (
      <Switch fallback={words}>
        <Match when={words.length > 2 && words.startsWith('*') && words.endsWith('*')}>
          <b>{words.slice(1, -1)}</b>
        </Match>
        <Match when={words.length > 2 && words.startsWith('_') && words.endsWith('_')}>
          <i>{words.slice(1, -1)}</i>
        </Match>
      </Switch>
    )}
  </For>
);

export const MessageText = (props: MessageTextProps) => (
  <For each={splitLines(props.text)}>
    {(line) => (
      <p class={[styles['line'], line.startsWith(QUOTE_SIGN) && styles['quote']]}>
        <FormattedLine text={line.startsWith(QUOTE_SIGN) ? line.slice(QUOTE_SIGN.length) : line} />
      </p>
    )}
  </For>
);
