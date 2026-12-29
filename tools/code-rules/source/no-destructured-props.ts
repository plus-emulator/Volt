import { defineRule, type ESTree } from '@oxlint/plugins';

type ComponentFunction = ESTree.ArrowFunctionExpression | ESTree.Function;

const COMPONENT_NAME = /^[A-Z][a-zA-Z\d]*$/;

const findName = (node: ComponentFunction): string => {
  const { parent } = node;
  if (parent.type === 'VariableDeclarator' && parent.id.type === 'Identifier') return parent.id.name;
  return node.type === 'ArrowFunctionExpression' ? '' : (node.id?.name ?? '');
};

const isComponent = (node: ComponentFunction): boolean => {
  const [props] = node.params;
  return COMPONENT_NAME.test(findName(node)) || (props?.type === 'Identifier' && props.name === 'props');
};

const findTarget = (value: ESTree.Node): ESTree.Node | undefined => {
  const { parent } = value;
  if (parent?.type === 'VariableDeclarator') return parent.id;
  return parent?.type === 'AssignmentExpression' ? parent.left : undefined;
};

export const noDestructuredProps = defineRule({
  create(context) {
    const checkTarget = (node: ESTree.Node | undefined): void => {
      if (node?.type !== 'ObjectPattern') return;
      context.report({ node, message: 'Destructured props stop updating in Solid. Read them from props.' });
    };
    const checkComponent = (node: ComponentFunction): void => {
      const [props] = node.params;
      if (!isComponent(node)) return;
      checkTarget(props);
      const variables = context.sourceCode.getDeclaredVariables(node);
      const references = variables.find(({ identifiers }) => identifiers.some((name) => name === props))?.references;
      for (const { identifier } of references ?? []) checkTarget(findTarget(identifier));
    };

    return {
      ArrowFunctionExpression: checkComponent,
      FunctionDeclaration: checkComponent,
      FunctionExpression: checkComponent,
    };
  },
});
