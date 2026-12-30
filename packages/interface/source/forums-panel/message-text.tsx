import { createMemo, For, Match, Switch } from 'solid-js';
import styles from './message-row.module.css';
import { readQuotedLine, splitLines } from './write-quote.ts';

interface MessageTextProps {
  readonly text: string;
}

interface TextBlock {
  readonly isQuote: boolean;
  readonly lines: string[];
}

const MARKED_WORDS = /(\\?(?:\*[^*]+\*|_[^_]+_)|@\S+)/;
const UNMARKED_ENDING = /\S$/;

const splitBlocks = (text: string): readonly TextBlock[] => {
  const blocks: TextBlock[] = [];
  for (const line of splitLines(text)) {
    const quoted = readQuotedLine(line);
    const isQuote = quoted !== undefined;
    const last = blocks.at(-1);
    if (last?.isQuote === isQuote) last.lines.push(quoted ?? line);
    else blocks.push({ isQuote, lines: [quoted ?? line] });
  }
  return blocks;
};

const splitWords = (text: string) => {
  const pieces = text.split(MARKED_WORDS);
  return pieces.map((words, position) => {
    const isMarked = position % 2 === 1;
    const isMention = words.startsWith('@') && !UNMARKED_ENDING.test(pieces[position - 1] ?? '');
    return { words, mark: isMarked && (isMention || !words.startsWith('@')) ? words.charAt(0) : '' };
  });
};

const FormattedText = (props: MessageTextProps) => (
  <For each={splitWords(props.text)}>
    {({ mark, words }) => (
      <Switch fallback={words}>
        <Match when={mark === '\\'}>{words.slice(1)}</Match>
        <Match when={mark === '@'}>
          <u>{words.slice(1)}</u>
        </Match>
        <Match when={mark === '*'}>
          <b>
            <FormattedText text={words.slice(1, -1)} />
          </b>
        </Match>
        <Match when={mark === '_'}>
          <i>
            <FormattedText text={words.slice(1, -1)} />
          </i>
        </Match>
      </Switch>
    )}
  </For>
);

export const MessageText = (props: MessageTextProps) => {
  const blocks = createMemo(() => splitBlocks(props.text));
  return (
    <For each={blocks()}>
      {({ isQuote, lines }) => (
        <p class={[styles['words'], isQuote && styles['quote']]}>
          <FormattedText text={lines.join('\n')} />
        </p>
      )}
    </For>
  );
};
