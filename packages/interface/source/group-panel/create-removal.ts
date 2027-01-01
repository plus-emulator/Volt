import type { MemberRemoval } from '@volt/world';
import { type Accessor, createSignal } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { GroupControls } from '../group-controls.ts';

export const createRemoval = (
  { groupMembers, members }: Pick<GroupControls, 'groupMembers' | 'members'>,
  readGroupId: Accessor<number>,
  readAccountId: Accessor<number>,
) => {
  const counted = followSource(groupMembers, ({ removal }) => removal);
  const [question, setQuestion] = createSignal<{ readonly earlierAnswer: MemberRemoval | undefined }>();
  return {
    removal: (): MemberRemoval | undefined => {
      const asked = question();
      const answer = counted();
      if (!asked || answer === asked.earlierAnswer) return undefined;
      return answer?.groupId === readGroupId() && answer.accountId === readAccountId() ? answer : undefined;
    },
    ask: (): void => {
      setQuestion({ earlierAnswer: counted() });
      members.askRemoval(readGroupId(), readAccountId());
    },
    close: (): void => {
      setQuestion(undefined);
    },
    confirm: (): void => members.remove(readGroupId(), readAccountId()),
  };
};
