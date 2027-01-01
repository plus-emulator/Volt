import type { NewRoom } from '@volt/world';
import { createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';

const SHORTEST_NAME = 3;
const EMPTY_ROOM = { name: '', description: '', capacity: 10, tradePolicy: 'nobody' } as const;

export const createRoomDraft = ({ commands, navigator }: NavigatorControls) => {
  const [draft, setDraft] = createSignal<Partial<NewRoom>>({});
  const [hasNameError, setHasNameError] = createSignal(false);
  const models = followSource(navigator, (source) => source.models);
  const categories = followSource(navigator, (source) => source.categories);
  let sentDraft: Partial<NewRoom> | undefined;
  const room = (): NewRoom => ({
    ...EMPTY_ROOM,
    category: categories().find(({ canChoose }) => canChoose)?.id ?? 0,
    modelName: models()[0]?.name ?? '',
    ...draft(),
  });
  return {
    models,
    room,
    hasNameError,
    change: (part: Partial<NewRoom>): void => {
      setDraft((previous) => ({ ...previous, ...part }));
    },
    create: (): void => {
      const name = room().name.trim();
      const isNamed = name.length >= SHORTEST_NAME;
      setHasNameError(!isNamed);
      if (!isNamed || draft() === sentDraft) return;
      sentDraft = draft();
      commands.createRoom({ ...room(), name });
    },
  };
};
