import { type Component, createContext, createMemo, type Element as SolidElement, Show, useContext } from 'solid-js';
import { type Contribution, ContributionList } from '../contribution-list.ts';
import { followSource } from '../follow-source.ts';
import type { PartName } from './part-names.ts';

export interface ReplacedPart {
  readonly Standard: Component;
  readonly section?: string | undefined;
  readonly onClose?: (() => void) | undefined;
}

export interface PartReplacement extends Contribution {
  readonly name: PartName;
  readonly component: Component<ReplacedPart>;
}

export const PartReplacements = createContext(new ContributionList<PartReplacement>());

interface InterfacePartProps extends Omit<ReplacedPart, 'Standard'> {
  readonly name: PartName;
  readonly children: SolidElement;
}

export const InterfacePart = (props: InterfacePartProps) => {
  const replacements = followSource(useContext(PartReplacements), ({ entries }) => entries);
  const replacement = createMemo(() => replacements().findLast(({ name }) => name === props.name));
  const Standard = () => props.children;
  return (
    <Show when={replacement()} keyed fallback={props.children}>
      {({ component: Replacement }) => (
        <Replacement Standard={Standard} section={props.section} onClose={props.onClose} />
      )}
    </Show>
  );
};
