const KEY_LIST = /^packages\/interface\/source\/window-text-keys\//;
const READER = /^(?:packages\/interface|apps\/hotel)\/source\/.*\.tsx?$/;
const QUOTED = /(['"])([a-z][\w.]*\.[\w.]+)\1/g;
const FILLED = /`([a-z][^`\s]*\$\{[^`]*)`/g;

const matchFilledKey = (template: string): RegExp =>
  new RegExp(
    `^${template
      .split(/\$\{[^}]*\}/)
      .map((part) => RegExp.escape(part))
      .join('.+')}$`,
  );

export const findUnreadTexts = (contents: ReadonlyMap<string, string>): readonly string[] => {
  const files = [...contents];
  const code = files
    .filter(([path]) => READER.test(path) && !KEY_LIST.test(path))
    .map(([, content]) => content)
    .join('\n');
  const quotedKeys = new Set([...code.matchAll(QUOTED)].map(([, , key]) => key));
  const filledKeys = [...code.matchAll(FILLED)].map(([, template = '']) => matchFilledKey(template));
  return files
    .filter(([path]) => KEY_LIST.test(path))
    .flatMap(([path, content]) =>
      [...content.matchAll(QUOTED)]
        .map(([, , key = '']) => key)
        .filter((key) => !quotedKeys.has(key) && !filledKeys.some((pattern) => pattern.test(key)))
        .map((key) => `${path}: no window reads ${key}`),
    );
};
