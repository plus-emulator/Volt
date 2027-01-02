import type { CampaignSettings, HotelWidget, SeasonalCalendar, WidgetElement } from '@volt/interface';
import { type Check, isCount, isOptional } from './setting-checks.ts';

type FieldChecks = Readonly<Record<string, Check>>;

const MOST_WIDGETS = 24;
const MOST_ELEMENTS = 20;
const MOST_CALENDAR_DAYS = 100;
const MOST_RARE_TEASERS = 3;
const SLOT_COUNT = 6;
const NAME_PATTERN = /^[\w-]{1,64}$/;
const PICTURE_PATTERN = /^(?:[\w-]+\/)*[\w-]+\.(?:gif|png)$/;

const isText: Check = (value) => typeof value === 'string';
const isName: Check = (value) => typeof value === 'string' && NAME_PATTERN.test(value);
const isPicture: Check = (value) => typeof value === 'string' && PICTURE_PATTERN.test(value);
const isMoment: Check = (value) => typeof value === 'string' && !Number.isNaN(Date.parse(value));

const isCountUpTo =
  (most: number): Check =>
  (value) =>
    isCount(value) && value >= 1 && value <= most;

const isListOf =
  (isRight: Check, most: number): Check =>
  (value) =>
    Array.isArray(value) && value.length <= most && value.every(isRight);

const readFields = (value: unknown): ReadonlyMap<string, unknown> =>
  new Map(typeof value === 'object' && value !== null ? Object.entries(value) : []);

const hasFields = (value: unknown, checks: FieldChecks): boolean => {
  const fields = readFields(value);
  return Object.entries(checks).every(([name, isRight]) => isRight(fields.get(name)));
};

const hasKnownKind = (value: unknown, kinds: ReadonlyMap<unknown, FieldChecks>): boolean => {
  const checks = kinds.get(readFields(value).get('kind'));
  return checks !== undefined && hasFields(value, checks);
};

const ELEMENT_KINDS: Readonly<Record<WidgetElement['kind'], FieldChecks>> = {
  badge: { text: isText, badgeCode: isName },
  button: { text: isText, link: isText },
  caption: { text: isText },
  competitionRoom: { text: isText, competitionCode: isName },
  dailyQuest: {},
  enterRoom: { text: isText, enteredText: isText, competitionCode: isName },
  goalScore: {},
  goalTimer: { text: isText },
  link: { text: isText, link: isText },
  onlineGoal: { code: isName, badgeCode: isName },
  onlineMeter: {},
  picture: { path: isPicture },
  spacing: {},
  subcaption: { text: isText },
  text: { text: isText },
  timer: { text: isText, endsAt: isMoment },
  title: { text: isText },
};

const ELEMENT_CHECKS = new Map<unknown, FieldChecks>(Object.entries(ELEMENT_KINDS));

const WIDGET_KINDS: Readonly<Record<HotelWidget['kind'], FieldChecks>> = {
  communityGoal: { shopPage: isOptional(isName) },
  custom: { elements: isListOf((element) => hasKnownKind(element, ELEMENT_CHECKS), MOST_ELEMENTS) },
  dailyQuest: {},
  goalPrizes: {},
  goalVote: {},
  hallOfFame: { goalCode: isName, competitionCode: isOptional(isName) },
  teamGoal: {},
};

const WIDGET_CHECKS = new Map<unknown, FieldChecks>(Object.entries(WIDGET_KINDS));

const PLACE_CHECKS: FieldChecks = {
  slot: isCountUpTo(SLOT_COUNT),
  startsAt: isOptional(isMoment),
  endsAt: isOptional(isMoment),
};

const isHotelWidget = (value: unknown): value is HotelWidget =>
  hasFields(value, PLACE_CHECKS) && hasKnownKind(value, WIDGET_CHECKS);

const isShopPages = (value: unknown): value is CampaignSettings['shopPages'] =>
  typeof value === 'object' && value !== null && Object.values(value).every(isName);

const isSeasonalCalendar = (value: unknown): value is SeasonalCalendar =>
  hasFields(value, {
    campaignPrefix: isName,
    pointsType: isCount,
    dayCount: isCountUpTo(MOST_CALENDAR_DAYS),
    rareTeasers: isListOf(
      (teaser) => hasFields(teaser, { day: isCount, pictureName: isName, shopPage: isName }),
      MOST_RARE_TEASERS,
    ),
  });

const isNewPlayerQuests = (value: unknown): value is NonNullable<CampaignSettings['newPlayerQuests']> =>
  hasFields(value, { campaign: isName, delaySeconds: isCount });

const reportFault = (name: string): void =>
  reportError(new Error(`hotel-settings.json: "campaigns.${name}" is wrong, see docs/hotel-setup.md`));

export const readCampaignSettings = (settings: object): CampaignSettings => {
  const fields = readFields(settings);
  const keep = <Value>(name: string, isRight: (value: unknown) => value is Value): Value | undefined => {
    const value = fields.get(name);
    if (isRight(value)) return value;
    if (value !== undefined) reportFault(name);
    return undefined;
  };
  const listed = fields.get('widgets') ?? [];
  const widgets = Array.isArray(listed) ? listed.slice(0, MOST_WIDGETS).filter(isHotelWidget) : [];
  if (!Array.isArray(listed) || widgets.length < listed.length) reportFault('widgets');
  return {
    widgets,
    shopPages: keep('shopPages', isShopPages) ?? {},
    seasonalCalendar: keep('seasonalCalendar', isSeasonalCalendar),
    newPlayerQuests: keep('newPlayerQuests', isNewPlayerQuests),
  };
};
