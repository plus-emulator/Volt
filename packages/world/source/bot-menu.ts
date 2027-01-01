export const BOT_SKILLS = {
  figure: 1,
  speech: 2,
  walking: 3,
  dance: 4,
  name: 5,
  link: 7,
  proceed: 8,
  tour: 10,
  noPickUp: 12,
  search: 14,
} as const;

export interface BotMenuChoice {
  readonly skill: number;
  readonly value: string;
}

const ANSWERED_SKILLS: ReadonlySet<number> = new Set([
  BOT_SKILLS.link,
  BOT_SKILLS.proceed,
  BOT_SKILLS.search,
  BOT_SKILLS.tour,
]);

export const hasBotSkill = (botMenu: readonly BotMenuChoice[], skill: keyof typeof BOT_SKILLS): boolean =>
  botMenu.some((choice) => choice.skill === BOT_SKILLS[skill]);

export const hasGuideChoices = (botMenu: readonly BotMenuChoice[]): boolean =>
  botMenu.some(({ skill }) => ANSWERED_SKILLS.has(skill));
