import { defineRule, type ESTree } from '@oxlint/plugins';

const BOOLEAN_NAME = /^_?(?:(?:is|has|can)(?=[A-Z\d])|(?:IS|HAS|CAN)_)/;
const BOOLEAN_OPERATORS = new Set(['==', '!=', '===', '!==', '<', '<=', '>', '>=', 'in', 'instanceof']);

const isBooleanExpression = (expression: ESTree.Expression): boolean => {
  if (expression.type === 'Literal') return typeof expression.value === 'boolean';
  if (expression.type === 'UnaryExpression') return expression.operator === '!';
  return expression.type === 'BinaryExpression' && BOOLEAN_OPERATORS.has(expression.operator);
};

const isBooleanAnnotation = (annotation: ESTree.TSTypeAnnotation | null | undefined): boolean =>
  annotation?.typeAnnotation.type === 'TSBooleanKeyword';

const isBooleanFunction = (expression: ESTree.Expression): boolean => {
  if (expression.type !== 'ArrowFunctionExpression' && expression.type !== 'FunctionExpression') return false;
  return isBooleanAnnotation(expression.returnType);
};

const isBooleanSignal = (expression: ESTree.Expression): boolean => {
  if (expression.type !== 'CallExpression' || expression.callee.type !== 'Identifier') return false;
  const [initialValue] = expression.arguments;
  if (!initialValue || initialValue.type === 'SpreadElement') return false;
  return expression.callee.name === 'createSignal' && isBooleanExpression(initialValue);
};

export const booleanNamePrefix = defineRule({
  create(context) {
    const checkName = (node: ESTree.Node | null | undefined): void => {
      if (node?.type !== 'Identifier' || BOOLEAN_NAME.test(node.name)) return;
      context.report({ node, message: `Boolean "${node.name}" must start with is, has or can.` });
    };

    return {
      Identifier(node) {
        if ('typeAnnotation' in node && isBooleanAnnotation(node.typeAnnotation)) checkName(node);
      },
      VariableDeclarator({ id, init }) {
        if (!init) return;
        if (id.type === 'ArrayPattern' && isBooleanSignal(init)) checkName(id.elements[0]);
        if (id.type !== 'Identifier' || isBooleanAnnotation(id.typeAnnotation)) return;
        if (isBooleanExpression(init) || isBooleanFunction(init)) checkName(id);
      },
      FunctionDeclaration({ id, returnType }) {
        if (isBooleanAnnotation(returnType)) checkName(id);
      },
      PropertyDefinition({ key, typeAnnotation }) {
        if (isBooleanAnnotation(typeAnnotation)) checkName(key);
      },
      TSPropertySignature({ key, typeAnnotation }) {
        if (isBooleanAnnotation(typeAnnotation)) checkName(key);
      },
    };
  },
});
