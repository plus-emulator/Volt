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

interface CategoryEditor {
  readonly answer: Accessor<CategoriesAnswer | undefined>;
  readonly load: () => void;
  readonly add: () => Promise<void>;
  readonly move: (categoryId: number) => void;
  readonly remove: (category: CategoryView) => Promise<void>;
  readonly rename: (category: CategoryView) => Promise<void>;
}

export const createCategoryEditor = (hotel: PluginApi, readFriendId: () => number): CategoryEditor => {
  const { messages, notices, text } = hotel;
  const [answer, setAnswer] = createSignal<CategoriesAnswer>();

  const ask = async (writeQuestion: (friend: number) => ServerQuestion<CategoriesAnswer>): Promise<void> => {
    const friendId = readFriendId();
    const received = await messages.ask(writeQuestion(friendId));
    const error = received ? received.error : 'other';
    if (error !== '') notices.show(text(`error.${error}`));
    if (received && friendId === readFriendId()) setAnswer(received);
  };

  const askName = (title: string, startText: string): Promise<string | undefined> =>
    notices.askText({ title: text(title), text: text('name'), startText, longestText: answer()?.longestName ?? 0 });

  return {
    answer,
    load: () => void ask((friend) => askList({ friend })),
    add: async () => {
      const name = await askName('add', '');
      if (name !== undefined) await ask((friend) => askAdd({ name, friend }));
    },
    move: (categoryId) => void ask((friend) => askMove({ friend, categoryId })),
    remove: async ({ id, name }) => {
      const question = { title: text('title'), text: text('remove.confirm', { name }), acceptTitle: text('remove') };
      if (await notices.confirm(question)) await ask((friend) => askRemove({ categoryId: id, friend }));
    },
    rename: async (category) => {
      const name = await askName('rename', category.name);
      if (name !== undefined) await ask((friend) => askRename({ categoryId: category.id, name, friend }));
    },
  };
};
