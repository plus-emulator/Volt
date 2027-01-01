import { effect as createRenderEffect, insert as insertContent } from '@solidjs/web';
import { createEffect as createSolidEffect, getOwner } from 'solid-js';

const requireOwner = (): void => {
  if (!getOwner()) throw new Error('A plugin creates its effects in a component or before the first await of activate');
};

export const createEffect: typeof createSolidEffect = (compute, apply, options) => {
  requireOwner();
  createSolidEffect(compute, apply, options);
};

export const effect: typeof createRenderEffect = (compute, apply, options) => {
  requireOwner();
  createRenderEffect(compute, apply, options);
};

export const insert: typeof insertContent = (parent, content, ...place) => {
  if ([content].flat(Number.POSITIVE_INFINITY).some((part) => typeof part === 'function')) requireOwner();
  insertContent(parent, content, ...place);
};
