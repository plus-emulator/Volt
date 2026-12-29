import { createEffect as createSolidEffect, getOwner } from 'solid-js';

export const createEffect: typeof createSolidEffect = (compute, apply, options) => {
  if (!getOwner()) throw new Error('A plugin creates its effects in a component or before the first await of activate');
  createSolidEffect(compute, apply, options);
};
