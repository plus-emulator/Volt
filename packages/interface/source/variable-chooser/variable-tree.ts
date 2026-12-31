import type { WiredVariable } from '@volt/world';

export interface VariableNode {
  readonly name: string;
  readonly variable: WiredVariable | undefined;
  readonly children: readonly VariableNode[];
}

interface Entry {
  readonly variable: WiredVariable;
  readonly parts: readonly string[];
}

const MOST_PARTS = 20;

const splitName = (name: string): readonly string[] => {
  const parts = name.split('.');
  const last = MOST_PARTS - 1;
  return parts.length > MOST_PARTS ? [...parts.slice(0, last), parts.slice(last).join('.')] : parts;
};

const growBranch = (entries: readonly Entry[], depth: number): readonly VariableNode[] =>
  [...Map.groupBy(entries, ({ parts }) => parts[depth] ?? '')].map(([name, members]) => ({
    name,
    variable: members.find(({ parts }) => parts.length === depth + 1)?.variable,
    children: growBranch(
      members.filter(({ parts }) => parts.length > depth + 1),
      depth + 1,
    ),
  }));

const findOnlyVariable = ({ children, variable }: VariableNode): WiredVariable | undefined => {
  const [child] = children;
  if (!child) return variable;
  return children.length === 1 && !variable ? findOnlyVariable(child) : undefined;
};

export const growTree = (variables: readonly WiredVariable[]): readonly VariableNode[] =>
  growBranch(
    variables.map((variable) => ({ variable, parts: splitName(variable.name) })),
    0,
  );

export const growShortTree = (variables: readonly WiredVariable[]): readonly VariableNode[] =>
  growTree(variables).map((node) => {
    const variable = findOnlyVariable(node);
    return variable ? { name: variable.name, variable, children: [] } : node;
  });

export const canReach = (node: VariableNode, canChoose: (variable: WiredVariable) => boolean): boolean =>
  (node.variable !== undefined && canChoose(node.variable)) ||
  node.children.some((child) => canReach(child, canChoose));
