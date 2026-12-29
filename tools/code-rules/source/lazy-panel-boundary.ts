import { defineRule, type ESTree } from '@oxlint/plugins';

const BOUNDARIES = new Set(['LoadedPanel', 'OpenedPanel', 'PickerButton']);
const CONDITIONS = new Set(['Show', 'Switch', 'Match', 'For', 'Index', 'Repeat']);

const readElementName = (node: ESTree.Node): string | undefined =>
  node.type === 'JSXElement' && node.openingElement.name.type === 'JSXIdentifier'
    ? node.openingElement.name.name
    : undefined;

const isCondition = (node: ESTree.Node): boolean => {
  if (node.type === 'ConditionalExpression' || node.type === 'LogicalExpression') return true;
  return CONDITIONS.has(readElementName(node) ?? '');
};

const isRearmingLoading = (node: ESTree.Node): boolean =>
  readElementName(node) === 'Loading' &&
  node.type === 'JSXElement' &&
  node.openingElement.attributes.some(
    (attribute) =>
      attribute.type === 'JSXAttribute' && attribute.name.type === 'JSXIdentifier' && attribute.name.name === 'on',
  );

const findLazyNames = (program: ESTree.Program): ReadonlySet<string> =>
  new Set(
    program.body.flatMap((statement) =>
      statement.type === 'VariableDeclaration'
        ? statement.declarations.flatMap(({ id, init }) =>
            id.type === 'Identifier' &&
            init?.type === 'CallExpression' &&
            init.callee.type === 'Identifier' &&
            init.callee.name === 'lazy'
              ? [id.name]
              : [],
          )
        : [],
    ),
  );

const isHeldByCondition = (element: ESTree.Node): boolean => {
  let isConditional = false;
  for (let node = element.parent; node; node = node.parent) {
    if (BOUNDARIES.has(readElementName(node) ?? '')) return isConditional;
    if (readElementName(node) === 'Loading') return isConditional && !isRearmingLoading(node);
    isConditional ||= isCondition(node);
  }
  return isConditional;
};

export const lazyPanelBoundary = defineRule({
  create(context) {
    let lazyNames: ReadonlySet<string> = new Set();
    return {
      Program(program) {
        lazyNames = findLazyNames(program);
      },
      JSXElement(element) {
        if (isCondition(element) && element.parent && readElementName(element.parent) === 'LoadedPanel') {
          context.report({
            node: element.openingElement,
            message:
              'A condition inside a LoadedPanel holds the whole interface. Give it to the LoadedPanel as `when`.',
          });
        }
        if (!lazyNames.has(readElementName(element) ?? '') || !isHeldByCondition(element)) return;
        context.report({
          node: element.openingElement,
          message:
            'A lazy component under a condition holds the whole interface while it loads. Give the condition to its LoadedPanel as `when`.',
        });
      },
    };
  },
});
