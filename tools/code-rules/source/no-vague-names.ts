import { defineRule, type ESTree } from '@oxlint/plugins';
import { findVagueWord } from './vague-words.ts';

export const noVagueNames = defineRule({
  create(context) {
    const checkName = (node: ESTree.Node): void => {
      if (node.type !== 'Identifier' && node.type !== 'PrivateIdentifier') return;
      const vagueWord = findVagueWord(node.name);
      if (!vagueWord) return;
      context.report({ node, message: `"${node.name}" uses the vague word "${vagueWord}". Name what it is.` });
    };

    return {
      'Program:exit'() {
        const definitions = context.sourceCode.scopeManager.scopes
          .flatMap(({ variables }) => variables)
          .flatMap(({ defs }) => defs)
          .filter(({ type }) => type !== 'ImportBinding');
        for (const { name } of definitions) checkName(name);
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
