import type { ButtonTargets, Plugin, PluginApi } from '@volt/plugin-api';
import { createSignal } from 'solid-js';
import { accessMessage, askDelete } from './generated/messages.ts';

type Stack = ButtonTargets['ownedFurniture'];

const MOST_AT_ONCE = 500;

const chooseAmount = async (hotel: PluginApi, owned: number, name: string): Promise<number | undefined> => {
  if (owned === 1) return owned;
  const highest = Math.min(owned, MOST_AT_ONCE);
  return hotel.notices.askNumber({
    title: hotel.text('title'),
    text: hotel.text('amount', { owned, name, highest }),
    highest,
    acceptTitle: hotel.text('delete'),
    declineTitle: hotel.text('cancel'),
  });
};

const deleteFurniture = async (hotel: PluginApi, { furniture, top }: Stack): Promise<void> => {
  const { notices, text } = hotel;
  const title = text('title');
  const describe = await hotel.loadFurnitureDescriber();
  const { title: name } = describe(top);
  const count = await chooseAmount(hotel, furniture.length, name);
  if (count === undefined) return;
  const question = { title, text: text('confirm', { count, name }), acceptTitle: text('delete') };
  if (!(await notices.confirm({ ...question, declineTitle: text('cancel') }))) return;

  const answer = await hotel.messages.ask(askDelete({ furni: furniture.slice(-count).map(({ id }) => id) }));
  if (answer?.ok) notices.show(text('done', { count: answer.deleted, name }));
  else await notices.alert({ title, text: text(`error.${answer ? answer.error : 'no_answer'}`) });
};

export const plugin: Plugin = {
  activate: (hotel) => {
    const [isAllowed, setIsAllowed] = createSignal(false);
    hotel.messages.listen(accessMessage, ({ allowed }) => setIsAllowed(allowed));
    hotel.addButton('ownedFurniture', {
      id: 'delete',
      title: hotel.text('delete'),
      isVisible: isAllowed,
      onPress: (stack) => deleteFurniture(hotel, stack),
    });
  },
};
