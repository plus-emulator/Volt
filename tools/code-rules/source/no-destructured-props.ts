import { defineRule, type ESTree } from '@oxlint/plugins';

type ComponentFunction = ESTree.ArrowFunctionExpression | ESTree.Function;

const COMPONENT_NAME = /^[A-Z][a-zA-Z\d]*$/;
const FIXED_PROPS = new Set([
  'bucket',
  'companions',
  'controls',
  'groups',
  'hotel',
  'line',
  'navigation',
  'people',
  'polls',
  'profiles',
  'staff',
  'tool',
  'warehouse',
  'wiredChests',
  'wiredRoom',
]);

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
  if (parent?.type === 'MemberExpression' && parent.object === value) return findTarget(parent);
  return parent?.type === 'AssignmentExpression' ? parent.left : undefined;
};

const findPropName = ({ parent }: ESTree.Node): string | undefined =>
  parent?.type === 'MemberExpression' && parent.property.type === 'Identifier' ? parent.property.name : undefined;

const isReference = (node: ESTree.Node): boolean =>
  node.type === 'MemberExpression' ? isReference(node.object) : node.type === 'Identifier';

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
      const variable = context.sourceCode
        .getDeclaredVariables(node)
        .find(({ identifiers }) => identifiers[0] === props);
      for (const { from, identifier } of variable?.references ?? []) {
        const propName = findPropName(identifier);
        const canRead = propName && (FIXED_PROPS.has(propName) || from.variableScope.block !== node);
        if (!canRead) checkTarget(findTarget(identifier));
      }
    };

    return {
      ArrowFunctionExpression: checkComponent,
      FunctionDeclaration: checkComponent,
      FunctionExpression: checkComponent,
      JSXAttribute({ name, value }) {
        if (typeof name.name !== 'string' || !FIXED_PROPS.has(name.name)) return;
        if (value?.type !== 'JSXExpressionContainer' || isReference(value.expression)) return;
        context.report({ node: value, message: `Components read "${name.name}" once. Pass an object that stays.` });
      },
    };
  },
});
