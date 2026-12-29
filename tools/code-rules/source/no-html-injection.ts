import { defineRule, type ESTree } from '@oxlint/plugins';

const HTML_SINK =
  /^(?:innerHTML|outerHTML|insertAdjacentHTML|srcdoc|createContextualFragment|setHTMLUnsafe|parseHTMLUnsafe)$/;
const DOCUMENT_WRITER = /^write(?:ln)?$/;

const readKey = ({ computed, property }: ESTree.MemberExpression): string | undefined => {
  if (property.type === 'Literal') return String(property.value);
  return !computed && property.type === 'Identifier' ? property.name : undefined;
};

const isDocument = (node: ESTree.Node): boolean =>
  node.type === 'MemberExpression'
    ? readKey(node) === 'document'
    : node.type === 'Identifier' && node.name === 'document';

export const noHtmlInjection = defineRule({
  create(context) {
    const report = (node: ESTree.Node, name: string): void =>
      context.report({ node, message: `"${name}" can run code that a player wrote. Build elements instead.` });
    const checkName = (node: ESTree.Node, name: unknown): void => {
      if (typeof name === 'string' && HTML_SINK.test(name)) report(node, name);
    };

    return {
      Identifier(node) {
        checkName(node, node.name);
      },
      JSXIdentifier(node) {
        checkName(node, node.name);
      },
      Literal(node) {
        checkName(node, node.value);
      },
      TemplateElement(node) {
        checkName(node, node.value.cooked);
      },
      MemberExpression(node) {
        const name = readKey(node) ?? '';
        if (DOCUMENT_WRITER.test(name) && isDocument(node.object)) report(node, `document.${name}`);
      },
    };
  },
});
