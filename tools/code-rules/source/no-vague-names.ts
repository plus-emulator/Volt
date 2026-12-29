import { type Definition, defineRule, type ESTree } from '@oxlint/plugins';
import { findVagueWord } from './vague-words.ts';

const readName = (node: ESTree.Node): string => {
  if (node.type === 'Literal') return String(node.value);
  return node.type === 'Identifier' || node.type === 'PrivateIdentifier' ? node.name : '';
};

const isGivenElsewhere = ({ name, node }: Definition): boolean =>
  node.type === 'ImportSpecifier' && readName(node.imported) === name.name;

export const noVagueNames = defineRule({
  create(context) {
    const checkName = (node: ESTree.Node): void => {
      const name = readName(node);
      const vagueWord = findVagueWord(name);
      if (!vagueWord) return;
      context.report({ node, message: `"${name}" uses the vague word "${vagueWord}". Name what it is.` });
    };

    return {
      'Program:exit'() {
        const definitions = context.sourceCode.scopeManager.scopes
          .flatMap(({ variables }) => variables)
          .flatMap(({ defs }) => defs)
          .filter((definition) => !isGivenElsewhere(definition));
        for (const { name } of definitions) checkName(name);
      },
      ExportSpecifier({ exported }) {
        checkName(exported);
      },
      MethodDefinition({ key }) {
        checkName(key);
      },
      PropertyDefinition({ key }) {
        checkName(key);
      },
      TSMethodSignature({ key }) {
        checkName(key);
      },
      TSPropertySignature({ key }) {
        checkName(key);
      },
    };
  },
});
