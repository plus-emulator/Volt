import { FORUM_AUDIENCES, type ForumAudience, type ForumRules } from '@volt/world';

export const isWider = (audience: ForumAudience, limit: ForumAudience): boolean =>
  FORUM_AUDIENCES.indexOf(audience) < FORUM_AUDIENCES.indexOf(limit);

const narrow = (audience: ForumAudience, limit: ForumAudience): ForumAudience =>
  isWider(audience, limit) ? limit : audience;

export const fitRules = (rules: ForumRules): ForumRules => {
  const repliers = narrow(rules.repliers, rules.readers);
  return { ...rules, repliers, starters: narrow(rules.starters, repliers) };
};
