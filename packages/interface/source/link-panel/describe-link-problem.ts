import type { LinkOperation, WiredLink } from '@volt/world';
import { nameKnown } from '../name-known.ts';
import type { WiredTextReader } from '../wired-texts.tsx';

const PROBLEMS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const describeLinkProblem = (
  { answer }: WiredLink,
  shownOperations: ReadonlySet<LinkOperation>,
  text: WiredTextReader,
): string =>
  answer?.problem && shownOperations.has(answer.operation)
    ? nameKnown(PROBLEMS, answer.problem, (known) => text(`wiredlink.error.${known}`))
    : '';
