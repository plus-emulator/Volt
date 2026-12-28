import { extname } from 'node:path';
import { parseSync } from 'oxc-parser';

type CommentFinder = (path: string, content: string) => readonly string[];

const findScriptComments: CommentFinder = (path, content) =>
  parseSync(path, content).comments.map(({ value }) => value.trim());

const STYLE_TOKENS = /\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|url\([^)]*\)/g;

const findStyleComments: CommentFinder = (_path, content) =>
  (content.match(STYLE_TOKENS) ?? []).filter((token) => token.startsWith('/*'));

const findPattern =
  (pattern: RegExp): CommentFinder =>
  (_path, content) =>
    content.match(pattern) ?? [];

const findMarkupComments = findPattern(/<!--[\s\S]*?-->/g);
const findShaderComments = findPattern(/\/\/.*|\/\*[\s\S]*?\*\//g);
const findYamlComments = findPattern(/(?<=^|\s)#.*/gm);

const COMMENT_FINDERS: Readonly<Record<string, CommentFinder>> = {
  '.cjs': findScriptComments,
  '.css': findStyleComments,
  '.frag': findShaderComments,
  '.glsl': findShaderComments,
  '.html': findMarkupComments,
  '.js': findScriptComments,
  '.jsx': findScriptComments,
  '.mjs': findScriptComments,
  '.mts': findScriptComments,
  '.svg': findMarkupComments,
  '.ts': findScriptComments,
  '.tsx': findScriptComments,
  '.vert': findShaderComments,
  '.yaml': findYamlComments,
  '.yml': findYamlComments,
};

export const findComments: CommentFinder = (path, content) => COMMENT_FINDERS[extname(path)]?.(path, content) ?? [];
