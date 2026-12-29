import type { FurnitureState } from '@volt/protocol';
import type { GroupLook } from '@volt/world';

const GROUP_TEXT_COUNT = 5;

export const readGroupLook = ({ texts }: Pick<FurnitureState, 'texts'>): GroupLook | undefined => {
  const [, groupId, badge = '', firstColor = '', secondColor = ''] = texts;
  const id = Number(groupId);
  return texts.length === GROUP_TEXT_COUNT && id > 0 ? { id, badge, firstColor, secondColor } : undefined;
};
