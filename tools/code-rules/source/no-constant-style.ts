import { type Context, defineRule, type ESTree } from '@oxlint/plugins';

const ELEMENT_NAME = /^[a-z]/;

type Scope = ReturnType<Context['sourceCode']['getScope']>;

const findDeclarator = (name: string, scope: Scope | null): ESTree.Node | undefined => {
  if (!scope) return undefined;
  const variable = scope.set.get(name);
  return variable ? variable.defs[0]?.node : findDeclarator(name, scope.upper);
};

const readFixedValue = (declarator: ESTree.Node | undefined): ESTree.Node | null | undefined => {
  if (declarator?.type !== 'VariableDeclarator' || declarator.id.type !== 'Identifier') return undefined;
  const { init, parent } = declarator;
  return parent.type === 'VariableDeclaration' && parent.kind === 'const' ? init : undefined;
};

const isConstant = (value: ESTree.Node | null | undefined, scope: Scope): boolean => {
  if (!value) return false;
  if (value.type === 'Identifier') return isConstant(readFixedValue(findDeclarator(value.name, scope)), scope);
  if (value.type === 'TemplateLiteral') return value.expressions.every((part) => isConstant(part, scope));
  if (value.type === 'UnaryExpression') return isConstant(value.argument, scope);
  if (value.type === 'BinaryExpression') return isConstant(value.left, scope) && isConstant(value.right, scope);
  return value.type === 'Literal';
};

const listStyles = (style: ESTree.JSXAttributeValue | null): readonly ESTree.Node[] => {
  const value = style?.type === 'JSXExpressionContainer' ? style.expression : style;
  if (value?.type !== 'ObjectExpression') return value ? [value] : [];
  return value.properties.flatMap((entry) => (entry.type === 'Property' && !entry.computed ? [entry.value] : []));
};

export const noConstantStyle = defineRule({
  create(context) {
    return {
      JSXAttribute({ name, parent, value }) {
        if (name.name !== 'style' || parent.type !== 'JSXOpeningElement') return;
        if (parent.name.type !== 'JSXIdentifier' || !ELEMENT_NAME.test(parent.name.name)) return;
        for (const node of listStyles(value)) {
          if (!isConstant(node, context.sourceCode.getScope(node))) continue;
          context.report({
            node,
            message:
              'A constant style becomes markup, which the security policy of a hotel refuses. Use the stylesheet.',
          });
        }
      },
    };
  },
});
