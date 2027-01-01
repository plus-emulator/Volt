import type { ForumMessage, ForumThread } from '@volt/world';
import { createSignal } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import { addQuote } from './add-quote.ts';
import { writeQuote } from './write-quote.ts';

interface MessageDraft {
  readonly groupId: number;
  readonly thread: ForumThread | undefined;
}

export const createMessageDraft = () => {
  const readText = useWindowTexts();
  const [draft, setDraft] = createSignal<MessageDraft>();
  const [text, setText] = createSignal('');
  const find = (groupId: number): MessageDraft | undefined => {
    const current = draft();
    return current?.groupId === groupId ? current : undefined;
  };
  const start = (groupId: number, thread?: ForumThread): void => {
    if (!find(groupId)) setText('');
    setDraft({ groupId, thread });
  };
  return {
    find,
    text,
    setText,
    start,
    quote: (groupId: number, thread: ForumThread, message: ForumMessage): void => {
      start(groupId, thread);
      setText((written) => addQuote(written, writeQuote(readText, message)));
    },
    close: (): void => {
      setDraft(undefined);
    },
  };
};
