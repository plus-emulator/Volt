import type { HelpSession, HelpStage } from '@volt/world';
import type { WindowRules } from '../panel/window-rules.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';

interface WindowLook {
  readonly title: WindowTextKey;
  readonly name?: string;
  readonly rules: WindowRules;
}

type LookedUpStage = Exclude<HelpStage['kind'], 'ended' | 'refused' | 'running'>;

const PLACE = [120, 80] as const;

const createRules = (
  size: NonNullable<WindowRules['size']>,
  margins: NonNullable<WindowRules['margins']>,
): WindowRules => ({
  size,
  place: PLACE,
  margins,
  dragArea: 'title',
  isRefitted: true,
});

const OFFER_RULES = createRules([282, 'auto'], [40, 1, 11]);
const FAILURE_RULES = createRules([242, 'auto'], [35, 8, 13]);
const REVIEW_RULES = createRules([279, 499], [42, 1, 1]);
const VOTES_RULES = createRules([248, 'auto'], [42, 1, 1]);

const TOUR_REFUSED: WindowLook = { title: 'guide.help.request.no_tour_guides.title', rules: FAILURE_RULES };
const QUESTION_REFUSED: WindowLook = { title: 'guide.help.request.rejected.title', rules: FAILURE_RULES };

const HELPED_RULES = createRules([282, 345], [40, 1, 6]);
const HELPING_RULES = createRules([282, 340], [35, 1, 9]);

const LOST: WindowLook = {
  title: 'guide.help.request.user.guide.disconnected.title',
  rules: createRules([282, 'auto'], [35, 1, 7]),
};
const RATING: WindowLook = {
  title: 'guide.help.request.user.feedback.title',
  rules: createRules([282, 'auto'], [40, 1, 8]),
};
const CLOSED: WindowLook = {
  title: 'guide.help.request.guide.closed.title',
  rules: createRules([282, 'auto'], [40, 11, 17]),
};

const LOOKS: Readonly<Record<LookedUpStage, WindowLook>> = {
  waiting: { title: 'guide.help.request.user.pending.title', rules: createRules([282, 'auto'], [35, 6, 13]) },
  offered: { title: 'guide.help.request.guide.accept.title', rules: OFFER_RULES },
  thanked: { title: 'guide.help.request.user.thanks.title', rules: createRules([282, 'auto'], [40, 11, 17]) },
  failed: { title: 'guide.help.request.error.title', rules: FAILURE_RULES },
  reviewOffered: { title: 'guide.bully.request.guide.accept.title', rules: OFFER_RULES },
  gathering: { title: 'guide.bully.request.guide.vote.title', rules: REVIEW_RULES },
  voting: { title: 'guide.bully.request.guide.vote.title', rules: REVIEW_RULES },
  counting: { title: 'guide.bully.request.guide.results.title', rules: VOTES_RULES },
  decided: { title: 'guide.bully.request.guide.results.final.title', rules: VOTES_RULES },
};

export const DRAFT_LOOK: WindowLook = {
  title: 'guide.help.request.user.create.title',
  rules: createRules([282, 'auto'], [35, 6, 6]),
};

const describeTalk = ({ isGuide, partner }: HelpSession): WindowLook =>
  isGuide
    ? { title: 'guide.help.request.guide.ongoing.title', name: partner.name, rules: HELPING_RULES }
    : { title: 'guide.help.request.user.ongoing.title', name: partner.name, rules: HELPED_RULES };

export const describeWindow = (stage: HelpStage): WindowLook => {
  if (stage.kind === 'running') return describeTalk(stage.session);
  if (stage.kind === 'refused') return stage.isTour ? TOUR_REFUSED : QUESTION_REFUSED;
  if (stage.kind !== 'ended') return LOOKS[stage.kind];
  if (stage.session.isGuide) return CLOSED;
  return stage.end === 'interrupted' ? LOST : RATING;
};
