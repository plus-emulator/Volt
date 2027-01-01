import type { OwnedFurniture, PluginApi } from '@volt/plugin-api';
import { type Accessor, createSignal } from 'solid-js';
import { askDelete } from './generated/messages.ts';

export interface ChosenFurniture {
  readonly name: string;
  readonly top: OwnedFurniture;
  readonly furniture: readonly OwnedFurniture[];
}

interface Deletion {
  readonly isBusy: Accessor<boolean>;
  readonly listOwned: (chosen: ChosenFurniture) => readonly OwnedFurniture[];
  readonly remove: (chosen: ChosenFurniture, amount: number) => Promise<void>;
}

export const createDeletion = (hotel: PluginApi, onDelete: () => void): Deletion => {
  const { messages, notices, state, text } = hotel;
  const title = text('title');
  const [isBusy, setIsBusy] = createSignal(false);

  const listOwned = ({ furniture }: ChosenFurniture): readonly OwnedFurniture[] =>
    furniture.filter(({ id }) => state.ownedFurniture()?.has(id));
  const showError = (error: string): Promise<void> => notices.alert({ title, text: text(`error.${error}`) });

  const askToDelete = async (chosen: ChosenFurniture, amount: number): Promise<void> => {
    const { name } = chosen;
    const question = text('confirm', { count: amount.toLocaleString(), name });
    if (!(await notices.confirm({ title, text: question, acceptTitle: text('delete'), isDangerous: true }))) return;
    const owned = listOwned(chosen);
    if (owned.length < amount) {
      await showError('refused');
      return;
    }
    const answer = await messages.ask(askDelete({ furni: owned.slice(-amount).map(({ id }) => id) }));
    if (!answer?.ok) {
      await showError(answer ? answer.error : 'no_answer');
      return;
    }
    onDelete();
    notices.show(text('done', { count: answer.deleted.toLocaleString(), name }));
  };

  return {
    isBusy,
    listOwned,
    remove: async (chosen, amount) => {
      setIsBusy(true);
      await askToDelete(chosen, amount);
      setIsBusy(false);
    },
  };
};
