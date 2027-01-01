import type { ButtonTargets, Plugin } from '@volt/plugin-api';
import { createSignal, Show } from 'solid-js';
import './delete-colors.css';
import { type ChosenFurniture, createDeletion } from './create-deletion.ts';
import { DeletePanel } from './delete-panel/delete-panel.tsx';
import { accessMessage } from './generated/messages.ts';

const PANEL_WIDTH = 300;

export const plugin: Plugin = {
  activate: (hotel) => {
    const [isAllowed, setIsAllowed] = createSignal(false);
    const [chosen, setChosen] = createSignal<ChosenFurniture>();
    const deletion = createDeletion(hotel, () => panel.close());
    const panel = hotel.addPanel({
      id: 'delete',
      title: hotel.text('title'),
      width: PANEL_WIDTH,
      component: () => (
        <Show when={chosen()} keyed>
          {(furniture) => (
            <DeletePanel
              hotel={hotel}
              furniture={furniture}
              owned={deletion.listOwned(furniture).length}
              isBusy={deletion.isBusy()}
              onDelete={(amount) => void deletion.remove(furniture, amount)}
              onCancel={panel.close}
            />
          )}
        </Show>
      ),
    });
    const choose = async ({ furniture, top }: ButtonTargets['ownedFurniture']): Promise<void> => {
      if (deletion.isBusy()) return;
      const describe = await hotel.loadFurnitureDescriber();
      setChosen({ name: describe(top).title, top, furniture });
      panel.open();
    };

    hotel.messages.listen(accessMessage, ({ allowed }) => setIsAllowed(allowed));
    hotel.addButton('ownedFurniture', {
      id: 'delete',
      title: hotel.text('delete'),
      isVisible: isAllowed,
      onPress: choose,
    });
  },
};
