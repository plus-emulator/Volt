import { defineRule } from '@oxlint/plugins';

const ELEMENT_NAME = /^[a-z]/;

export const noElementSpread = defineRule({
  create(context) {
    return {
      JSXSpreadAttribute(node) {
        const { parent } = node;
        if (parent.type !== 'JSXOpeningElement' || parent.name.type !== 'JSXIdentifier') return;
        if (!ELEMENT_NAME.test(parent.name.name)) return;
        context.report({
          node,
          message: 'A spread on an element adds 1.2 KB to the first room. Write each attribute.',
        });
      },
    };
  },
});
