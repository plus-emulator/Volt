const TOKEN_FILE = /\/(?:design-tokens|window-foundation)\.css$/;
const TOKEN = /(--(?:font-size|radius)-[a-z-]+):\s*([\d.]+rem)\s*;/g;
const DECLARATION = /(?<=[;{}]\s*)(--[a-z][a-z\d-]*|font(?:-size)?|border(?:-[a-z]+)*-radius)\s*:\s*([^;{}]+)/g;
const READ_PROPERTY = /var\(\s*(--[a-z][a-z\d-]*)/g;
const LINE_HEIGHT_OR_DISTANCE = /[-/]\s+[\d.]+rem\b/g;
const SIZE = /(?<![\w.-])[\d.]+rem\b/g;

interface Declaration {
  readonly path: string;
  readonly property: string;
  readonly value: string;
}

interface Token {
  readonly name: string;
  readonly size: string;
}

const listDeclarations = ([path, content]: readonly [path: string, content: string]): readonly Declaration[] =>
  [...content.matchAll(DECLARATION)].map(([, property = '', value = '']) => ({ path, property, value }));

const listFixedTokens = (styles: readonly (readonly [path: string, content: string])[]): readonly Token[] => {
  const tokens = styles
    .filter(([path]) => TOKEN_FILE.test(path))
    .flatMap(([, content]) => [...content.matchAll(TOKEN)])
    .map(([, name = '', size = '']) => ({ name, size }));
  return tokens.filter(({ name }) => tokens.filter((token) => token.name === name).length === 1);
};

const findSizesOfKind = (
  declarations: readonly Declaration[],
  tokens: readonly Token[],
  kind: RegExp,
): readonly string[] => {
  const direct = declarations.filter(({ property }) => kind.test(property));
  const readNames = new Set(direct.flatMap(({ value }) => [...value.matchAll(READ_PROPERTY)].map(([, name]) => name)));
  return [...direct, ...declarations.filter(({ property }) => readNames.has(property))].flatMap(
    ({ path, property, value }) =>
      (value.replace(LINE_HEIGHT_OR_DISTANCE, '').match(SIZE) ?? []).flatMap((size) => {
        const names = tokens.filter((token) => token.size === size).map(({ name }) => name);
        return names.length > 0 ? [`${path}: ${property} writes ${size} instead of ${names.join(' or ')}`] : [];
      }),
  );
};

export const findWrittenSizes = (contents: ReadonlyMap<string, string>): readonly string[] => {
  const styles = [...contents].filter(([path]) => path.endsWith('.css'));
  const declarations = styles.filter(([path]) => !TOKEN_FILE.test(path)).flatMap(listDeclarations);
  const tokens = listFixedTokens(styles);
  return [
    ...findSizesOfKind(
      declarations,
      tokens.filter(({ name }) => name.startsWith('--font-size-')),
      /^font(?:-size)?$/,
    ),
    ...findSizesOfKind(
      declarations,
      tokens.filter(({ name }) => name.startsWith('--radius-')),
      /^border.*-radius$/,
    ),
  ];
};
