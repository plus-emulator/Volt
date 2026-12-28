import { defineRule, type ESTree } from '@oxlint/plugins';

const COMPONENT_NAME = /^[A-Z][a-zA-Z\d]*$/;

export const noDestructuredProps = defineRule({
  create(context) {
    const checkComponent = (name: string | undefined, firstParameter: ESTree.Node | undefined): void => {
      if (!name || !COMPONENT_NAME.test(name) || firstParameter?.type !== 'ObjectPattern') return;
      context.report({
        node: firstParameter,
        message: 'Destructured props stop updating in Solid. Read them from props.',
      });
    };

    return {
      FunctionDeclaration({ id, params }) {
        checkComponent(id?.name, params[0]);
      },
      VariableDeclarator({ id, init }) {
        if (id.type !== 'Identifier' || init?.type !== 'ArrowFunctionExpression') return;
        checkComponent(id.name, init.params[0]);
      },
    };
  },
});
