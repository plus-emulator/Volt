import { type Accessor, onSettled } from 'solid-js';

export const focusAtOpen = (isWanted: Accessor<boolean | undefined>) => {
  let field: HTMLElement | undefined;
  onSettled(() => {
    if (isWanted()) field?.focus({ preventScroll: true });
  });
  return (element: HTMLElement): void => {
    field = element;
  };
};
