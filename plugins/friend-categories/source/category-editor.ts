import type { PluginApi, ServerQuestion } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import {
  askAdd,
  askList,
  askMove,
  askRemove,
  askRename,
  type CategoriesAnswer,
  type CategoryView,
} from './generated/messages.ts';

export interface CategoryEditor {
  readonly answer: Accessor<CategoriesAnswer | undefined>;
  readonly longestName: Accessor<number>;
  readonly error: Accessor<string>;
  readonly isBusy: Accessor<boolean>;
  readonly load: () => void;
  readonly add: (name: string) => Promise<boolean>;
  readonly move: (categoryId: number) => void;
  readonly remove: (category: CategoryView) => Promise<void>;
  readonly rename: (categoryId: number, name: string) => Promise<boolean>;
}

export const createCategoryEditor = (hotel: PluginApi, readFriendId: () => number): CategoryEditor => {
  const { messages, notices, text } = hotel;
  const [answer, setAnswer] = createSignal<CategoriesAnswer>();
  const [error, setError] = createSignal('');
  const [isBusy, setIsBusy] = createSignal(false);

  const ask = async (writeQuestion: (friend: number) => ServerQuestion<CategoriesAnswer>): Promise<boolean> => {
    const friendId = readFriendId();
    setIsBusy(true);
    const received = await messages.ask(writeQuestion(friendId));
    if (friendId !== readFriendId()) return false;
    const problem = received ? received.error : 'other';
    setIsBusy(false);
    setError(problem === '' ? '' : text(`error.${problem}`));
    if (received) setAnswer(received);
    return problem === '';
  };

  return {
    answer,
    longestName: () => answer()?.longestName ?? 0,
    error,
    isBusy,
    load: () => void ask((friend) => askList({ friend })),
    add: (name) => ask((friend) => askAdd({ name, friend })),
    move: (categoryId) => void ask((friend) => askMove({ friend, categoryId })),
    remove: async ({ id, name }) => {
      const question = { title: text('title'), text: text('remove.confirm', { name }), isDangerous: true };
      if (await notices.confirm(question)) await ask((friend) => askRemove({ categoryId: id, friend }));
    },
    rename: (categoryId, name) => ask((friend) => askRename({ categoryId, name, friend })),
  };
};
