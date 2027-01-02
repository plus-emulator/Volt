import { type Accessor, createMemo } from 'solid-js';
import type { FigureControls } from '../figure-controls.ts';
import { followSource } from '../follow-source.ts';
import { readFigureRules } from '../figure-rules.ts';
import { Tailor } from './tailor.ts';

export const createTailor = (
  { closet, player }: FigureControls,
  rulesText: Accessor<Promise<string>>,
): Accessor<Tailor> => {
  const rules = createMemo(async () => readFigureRules(await rulesText()));
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const ownedGarmentIds = followSource(closet, (source) => source.ownedGarmentIds);
  return createMemo(() => new Tailor(rules(), { isClubMember: isClubMember(), ownedGarmentIds: ownedGarmentIds() }));
};
