import { type Accessor, createEffect } from 'solid-js';

type Properties = Readonly<Record<string, string>>;

const NO_PROPERTIES: Properties = {};

export const followStyle = (
  element: Accessor<HTMLElement | undefined>,
  describe: () => Properties | undefined,
): void => {
  createEffect(
    () => ({ style: element()?.style, values: describe() ?? NO_PROPERTIES }),
    ({ style, values }, previous) => {
      if (!style) return;
      const written = previous?.style === style ? previous.values : NO_PROPERTIES;
      for (const name in written) if (!(name in values)) style.removeProperty(name);
      for (const [name, value] of Object.entries(values)) {
        if (value !== written[name]) style.setProperty(name, value);
      }
    },
  );
};
