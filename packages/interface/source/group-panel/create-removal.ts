import type { MemberRemoval } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';

interface RemovalQuestion {
  readonly isBlocking: boolean;
  readonly earlierAnswer: MemberRemoval | undefined;
}

export const createRemoval = (
  { groupMembers, members }: Pick<GroupControls, 'groupMembers' | 'members'>,
  readGroupId: Accessor<number>,
  readAccountId: Accessor<number>,
) => {
  const counted = followSource(groupMembers, ({ removal }) => removal);
  const [question, setQuestion] = createSignal<RemovalQuestion>();
  return {
    removal: (): MemberRemoval | undefined => {
      const asked = question();
      const answer = counted();
      if (!asked || answer === asked.earlierAnswer) return undefined;
      return answer?.groupId === readGroupId() && answer.accountId === readAccountId() ? answer : undefined;
    },
    isBlocking: (): boolean => question()?.isBlocking ?? false,
    ask: (isBlocking: boolean): void => {
      setQuestion({ isBlocking, earlierAnswer: counted() });
      members.askRemoval(readGroupId(), readAccountId());
    },
    close: (): void => {
      setQuestion(undefined);
    },
    confirm: (): void => {
      if (question()?.isBlocking) members.block(readGroupId(), readAccountId());
      else members.remove(readGroupId(), readAccountId());
    },
  };
};
