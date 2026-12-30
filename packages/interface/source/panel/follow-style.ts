import { type Accessor, createEffect } from 'solid-js';

export const followStyle = (
  element: Accessor<HTMLElement | undefined>,
  describe: () => Readonly<Record<string, string>> | undefined,
): void => {
  createEffect(
    () => ({ target: element(), values: describe() }),
    ({ target, values = {} }) => {
      for (const [name, value] of Object.entries(values)) target?.style.setProperty(name, value);
    },
  );
};
