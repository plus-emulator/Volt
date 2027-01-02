const TOKEN_FILE = /\/(?:design-tokens|window-foundation)\.css$/;
const THEME_FILE = /^themes\//;
const TOKEN = /(--(?:font-size|radius)-[a-z-]+):\s*([\d.]+)rem\s*;/g;
const DECLARATION = /(?<=[;{}]\s*)(--[a-z][a-z\d-]*|font(?:-size)?|border(?:-[a-z]+)*-radius)\s*:\s*([^;{}]+)/g;
const READ_PROPERTY = /var\(\s*(--[a-z][a-z\d-]*)/g;
const LINE_HEIGHT_OR_DISTANCE = /[-/]\s+[\d.]+(?:px|rem)\b/g;
const PIXELS_PER_REM = 16;
const SIZE = /(?<![\w.-])([\d.]+)(px|rem)\b/g;

interface Declaration {
  readonly path: string;
  readonly property: string;
  readonly value: string;
}

interface Token {
  readonly name: string;
  readonly rem: number;
}

const listDeclarations = ([path, content]: readonly [path: string, content: string]): readonly Declaration[] =>
  [...content.matchAll(DECLARATION)].map(([, property = '', value = '']) => ({ path, property, value }));

const listFixedTokens = (styles: readonly (readonly [path: string, content: string])[]): readonly Token[] => {
  const tokens = styles
    .filter(([path]) => TOKEN_FILE.test(path))
    .flatMap(([, content]) => [...content.matchAll(TOKEN)])
    .map(([, name = '', size = '']) => ({ name, rem: Number(size) }));
  return tokens.filter(({ name }) => tokens.filter((token) => token.name === name).length === 1);
};

const listReadNames = (value: string): readonly string[] =>
  [...value.matchAll(READ_PROPERTY)].flatMap(([, name]) => name ?? []);

const followReads = (declarations: readonly Declaration[], direct: readonly Declaration[]): ReadonlySet<string> => {
  const readNames = new Set(direct.flatMap(({ value }) => listReadNames(value)));
  for (const name of readNames) {
    const values = declarations.filter(({ property }) => property === name).map(({ value }) => value);
    for (const readName of values.flatMap(listReadNames)) readNames.add(readName);
  }
  return readNames;
};

const describeSize = ([written, size, unit]: RegExpExecArray, tokens: readonly Token[]): string | undefined => {
  const rem = unit === 'px' ? Number(size) / PIXELS_PER_REM : Number(size);
  const names = tokens.filter((token) => token.rem === rem).map(({ name }) => name);
  if (names.length > 0) return `writes ${written} instead of ${names.join(' or ')}`;
  return unit === 'px' ? `writes ${written} instead of ${rem}rem` : undefined;
};

const findSizesOfKind = (
  declarations: readonly Declaration[],
  tokens: readonly Token[],
  kind: RegExp,
): readonly string[] => {
  const direct = declarations.filter(({ property }) => kind.test(property));
  const readNames = followReads(declarations, direct);
  return [...direct, ...declarations.filter(({ property }) => readNames.has(property))].flatMap(
    ({ path, property, value }) =>
      [...value.replace(LINE_HEIGHT_OR_DISTANCE, '').matchAll(SIZE)].flatMap((match) => {
        const fault = describeSize(match, tokens);
        return fault ? [`${path}: ${property} ${fault}`] : [];
      }),
  );
};

export const findWrittenSizes = (contents: ReadonlyMap<string, string>): readonly string[] => {
  const styles = [...contents].filter(([path]) => path.endsWith('.css'));
  const declarations = styles
    .filter(([path]) => !TOKEN_FILE.test(path) && !THEME_FILE.test(path))
    .flatMap(listDeclarations);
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
