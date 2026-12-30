import type { Avatar, Treatment } from '@volt/world';
import { type Accessor, createEffect, createMemo, createSignal } from 'solid-js';
import { createConfirmation } from '../create-confirmation.ts';

export interface TreatmentChoice {
  readonly id: number;
  readonly title: string;
  readonly pet: Avatar;
  readonly productName: string;
  readonly treatment: Treatment;
}

const SILENCE_NOTICE = 'The hotel did not accept that.';

export const createTreatmentChoice = (listChoices: Accessor<readonly TreatmentChoice[]>) => {
  const confirmation = createConfirmation(SILENCE_NOTICE);
  const [chosenId, setChosenId] = createSignal<number>();
  const chosen = createMemo(() => listChoices().find(({ id }) => id === chosenId()));
  createEffect(chosen, (choice) => {
    if (!choice) confirmation.settle('');
  });
  return {
    confirmation,
    asked: () => (confirmation.stage() === 'choosing' ? undefined : chosen()),
    choose: (id: number): void => {
      setChosenId(id);
      confirmation.ask();
    },
  };
};
