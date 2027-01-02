import type { HelpStage } from '@volt/world';
import type { GuideControls } from '../guide-controls.ts';

const CLOSED_BY_PLAYER: ReadonlySet<HelpStage['kind']> = new Set<HelpStage['kind']>(['thanked', 'refused', 'failed']);

export const findClose = (
  stage: HelpStage,
  { commands, reviews }: Pick<GuideControls, 'commands' | 'reviews'>,
): (() => void) | undefined => {
  if (stage.kind === 'counting' || stage.kind === 'decided') return reviews.leave;
  if (stage.kind !== 'ended') return CLOSED_BY_PLAYER.has(stage.kind) ? commands.close : undefined;
  if (stage.session.isGuide) return () => commands.rate(true);
  return stage.end === 'interrupted' ? () => commands.rate(false) : undefined;
};
