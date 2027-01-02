import { extname } from 'node:path';
import { parseSync, Visitor } from 'oxc-parser';

type CommentFinder = (path: string, content: string) => readonly string[];

const TEMPLATE_COMMENTS = /^\s*\/\/.*|\/\*[\s\S]*?\*\//gm;

const findScriptComments: CommentFinder = (path, content) => {
  const { comments, program } = parseSync(path, content);
  const hiddenComments: string[] = [];
  new Visitor({
    ExpressionStatement: ({ directive }) => {
      if (directive) hiddenComments.push(directive);
    },
    TemplateElement: ({ value }) => {
      hiddenComments.push(...(value.raw.match(TEMPLATE_COMMENTS) ?? []));
    },
  }).visit(program);
  return [...comments.map(({ value }) => value.trim()), ...hiddenComments];
};

const findJsonComments: CommentFinder = (path, content) => findScriptComments(`${path}.js`, `(${content})`);

const STYLE_TOKENS = /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)"']*\)/g;

const findStyleComments: CommentFinder = (_path, content) =>
  (content.match(STYLE_TOKENS) ?? []).filter((token) => token.startsWith('/*'));

const findPattern =
  (pattern: RegExp): CommentFinder =>
  (_path, content) =>
    content.match(pattern) ?? [];

const INLINE_CODE = /<(script|style)\b[^>]*>([\s\S]*?)<\/\1>/gi;

const findMarkupComments: CommentFinder = (path, content) => [
  ...(content.match(/<!--[\s\S]*?(?:-->|$)/g) ?? []),
  ...content
    .matchAll(INLINE_CODE)
    .flatMap(([, tag, code = '']) =>
      tag?.toLowerCase() === 'style' ? findStyleComments(path, code) : findScriptComments(`${path}.js`, code),
    ),
];
const findShaderComments = findPattern(/\/\/.*|\/\*[\s\S]*?\*\//g);
const findHashComments = findPattern(/(?<=^|\s)#(?!!).*/gm);
const findNothing: CommentFinder = () => [];

const COMMENT_FINDERS: Readonly<Record<string, CommentFinder>> = {
  '': findHashComments,
  '.cjs': findScriptComments,
  '.css': findStyleComments,
  '.env': findHashComments,
  '.frag': findShaderComments,
  '.glsl': findShaderComments,
  '.html': findMarkupComments,
  '.js': findScriptComments,
  '.json': findJsonComments,
  '.jsx': findScriptComments,
  '.md': findNothing,
  '.mjs': findScriptComments,
  '.mts': findScriptComments,
  '.png': findNothing,
  '.py': findHashComments,
  '.sh': findHashComments,
  '.svg': findMarkupComments,
  '.ts': findScriptComments,
  '.tsx': findScriptComments,
  '.txt': findNothing,
  '.vert': findShaderComments,
  '.wav': findNothing,
  '.woff2': findNothing,
  '.yaml': findHashComments,
  '.yml': findHashComments,
};

export const findComments: CommentFinder = (path, content) => {
  const findCommentsOfKind = COMMENT_FINDERS[extname(path)];
  return findCommentsOfKind
    ? findCommentsOfKind(path, content)
    : [`unknown, because ${extname(path)} files have no check`];
};
