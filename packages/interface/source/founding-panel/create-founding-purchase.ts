import type { Groups } from '@volt/world';
import { createEffect } from 'solid-js';
import { type Confirmation, createConfirmation } from '../create-confirmation.ts';
import { followSource } from '../follow-source.ts';

export const createFoundingPurchase = (groups: Groups): Confirmation => {
  const purchase = createConfirmation('');
  createEffect(
    followSource(groups, ({ foundingRefusalCount }) => foundingRefusalCount),
    () => purchase.settle(''),
  );
  return purchase;
};
