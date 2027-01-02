import { createSignal } from 'solid-js';

export interface ChatRewordings {
  readonly find: (speechId: number) => string | undefined;
  readonly replaceWith: (rewordings: ReadonlyMap<number, string>) => void;
}

const NO_REWORDINGS: ReadonlyMap<number, string> = new Map();

export const createChatRewordings = (): ChatRewordings => {
  const [rewordings, setRewordings] = createSignal(NO_REWORDINGS, { ownedWrite: true });
  return {
    find: (speechId) => rewordings().get(speechId),
    replaceWith: (newRewordings) => void setRewordings(newRewordings),
  };
};
