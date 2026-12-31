const SETTING = /(--[a-z][a-z\d-]*)['"]?\s*:|setProperty\(\s*['"](--[a-z][a-z\d-]*)/g;
const USE = /var\(\s*(--[a-z][a-z\d-]*)\s*[,)]|getPropertyValue\(\s*['"](--[a-z][a-z\d-]*)/g;
const ART_PROPERTY = /^--(?:art|icon)-/;

const listNames = (content: string, pattern: RegExp): readonly string[] =>
  [...content.matchAll(pattern)]
    .flatMap(([, name, givenName]) => name ?? givenName ?? [])
    .filter((name) => !ART_PROPERTY.test(name));

export const findUnmatchedProperties = (contents: ReadonlyMap<string, string>): readonly string[] => {
  const files = [...contents].filter(([path]) => /\.(?:css|tsx?)$/.test(path));
  const settings = files.flatMap(([path, content]) => listNames(content, SETTING).map((name) => ({ name, path })));
  const uses = files.flatMap(([path, content]) => listNames(content, USE).map((name) => ({ name, path })));
  const setNames = new Set(settings.map(({ name }) => name));
  const usedNames = new Set(uses.map(({ name }) => name));
  return [
    ...uses.filter(({ name }) => !setNames.has(name)).map(({ name, path }) => `${path}: nothing sets ${name}`),
    ...settings.filter(({ name }) => !usedNames.has(name)).map(({ name, path }) => `${path}: nothing uses ${name}`),
  ];
};
