import { FURNITURE_HOLDER, PLAYER_HOLDER, ROOM_HOLDER } from '@volt/world';
import { conditionRows } from '../wired-fields/condition-rows.tsx';
import { ownWords } from '../wired-fields/field-text.ts';
import { check, checks, select } from '../wired-fields/plain-fields.tsx';
import { refusedWhen, when } from '../wired-fields/section.tsx';
import { text } from '../wired-fields/text-fields.tsx';
import { amount, variableOf } from '../wired-fields/variable-fields.tsx';
import type { WiredForm } from '../wired-panel/wired-form.ts';
import { LONGEST_NAME, referTo, TARGET_HOLDERS } from './shared-choices.ts';
import { describeWith } from './wired-description.ts';

const LONGEST_BUTTON_TEXT = 100;
const NUMBERS_PER_RULE = 7;
const HOLDERS = [ROOM_HOLDER, FURNITURE_HOLDER, PLAYER_HOLDER];
const RULES = [0, 1, 2];
const EVERY_RULE = [0, 1, 2, 3, 4, 5];
const COMPARED = 2;
const VISIBLE = 0;
const ENABLED = 1;
const USERS = 'wiredfurni.context_menu.restrictions.user';
const PETS = 'wiredfurni.context_menu.restrictions.pet';
const VARIABLE = 'wiredfurni.predicate.variable';

const RULE_KINDS = [
  { value: 0, title: 'wiredfurni.predicate.exists' },
  { value: 1, title: 'wiredfurni.predicate.absent' },
  { value: COMPARED, title: 'wiredfurni.predicate.matches' },
] as const;
const COMPARISONS = [
  { value: 0, title: ownWords('<') },
  { value: 3, title: ownWords('<=') },
  { value: 1, title: ownWords('=') },
  { value: 4, title: ownWords('!=') },
  { value: 5, title: ownWords('>=') },
  { value: 2, title: ownWords('>') },
];
const PLAYER_KINDS = [
  { value: 0, title: 'wiredfurni.context_menu.restrictions.user.everyone' },
  { value: 1, title: 'wiredfurni.context_menu.restrictions.user.team' },
  { value: 4, title: 'wiredfurni.context_menu.restrictions.user.other_teams' },
  { value: 2, title: 'wiredfurni.context_menu.restrictions.user.others' },
  { value: 3, title: 'wiredfurni.context_menu.restrictions.user.me' },
] as const;
const PET_KINDS = [
  { value: 0, title: 'wiredfurni.context_menu.restrictions.pet.all' },
  { value: 1, title: 'wiredfurni.context_menu.restrictions.pet.mine' },
  { value: 2, title: 'wiredfurni.context_menu.restrictions.pet.others' },
] as const;

const ID = /^\w{1,32}$/;

const writeId = (written: string): string => written.replaceAll(' ', '_').toLowerCase();

const hasFaultyId = (id: string): boolean => id !== '' && !ID.test(id);

const isRuleOn =
  (at: number) =>
  (form: WiredForm): boolean =>
    form.readNumber(at) === 1;

const listRuleRows = (position: number) => {
  const at = 1 + NUMBERS_PER_RULE * position;
  const slot = 2 * position;
  const isOn = isRuleOn(at);
  const tested = {
    title: 'wiredfurni.params.sources.merged.title.variables',
    holderAt: at + 2,
    furniture: slot,
    player: slot,
    slot,
    holders: HOLDERS,
    isUsed: isOn,
  } as const;
  const compared = referTo({
    optionAt: at + 4,
    numberAt: at + 5,
    holderAt: at + 6,
    slot: slot + 1,
    furniture: slot + 1,
    player: slot + 1,
    holders: HOLDERS,
    need: 'hasValue',
    isUsed: (form) => isOn(form) && form.readNumber(at + 1) === COMPARED && form.readNumber(at + 4) === 1,
  });
  return { at, tested, compared };
};

const ruleRows = EVERY_RULE.map(listRuleRows);

const listRules = (kind: typeof VISIBLE | typeof ENABLED) =>
  RULES.flatMap((place) => {
    const row = ruleRows[2 * place + kind];
    if (!row) return [];
    const { at, compared, tested } = row;
    return [
      {
        at,
        slots: [tested.slot, compared.slot],
        fields: [
          variableOf(tested, [select(at + 1, VARIABLE, RULE_KINDS)], VARIABLE),
          when(
            at + 1,
            [COMPARED],
            [select(at + 3, VARIABLE, COMPARISONS), amount(compared, 'wiredfurni.predicate.value')],
          ),
        ],
      },
    ];
  });

export const CONTEXT_MENU_ITEM = describeWith(
  {
    sources: ruleRows.flatMap(({ compared, tested }) => [tested, compared]),
    holder: { holderAt: 0, holders: TARGET_HOLDERS },
    width: 1.2,
  },
  text('wiredfurni.context_menu.id', { longest: LONGEST_NAME, clean: writeId }),
  refusedWhen((form) => hasFaultyId(form.readPart(0)), 'wiredfurni.error.context_menu.invalid_id'),
  refusedWhen(
    (form) => form.readPart(0) !== '' && form.readPart(1).trim() === '',
    'wiredfurni.error.context_menu.invalid_text',
  ),
  text('wiredfurni.context_menu.text', {
    longest: LONGEST_BUTTON_TEXT,
    part: 1,
    hint: 'wiredfurni.context_menu.text.tooltip',
  }),
  when(
    0,
    [FURNITURE_HOLDER],
    [
      checks('wiredfurni.context_menu.restrictions.furni', [
        check(43, 'wiredfurni.context_menu.restrictions.floor'),
        check(44, 'wiredfurni.context_menu.restrictions.wall'),
      ]),
    ],
  ),
  when(
    0,
    [PLAYER_HOLDER],
    [
      checks('wiredfurni.context_menu.restrictions.users', [
        check(45, USERS, { beside: [select(48, USERS, PLAYER_KINDS)] }),
        check(46, PETS, { beside: [select(49, PETS, PET_KINDS)] }),
        check(47, 'wiredfurni.context_menu.restrictions.bot'),
      ]),
    ],
  ),
  conditionRows(
    'wiredfurni.context_menu.visibility',
    'wiredfurni.context_menu.conditions.always_visible',
    listRules(VISIBLE),
  ),
  conditionRows(
    'wiredfurni.context_menu.enabled',
    'wiredfurni.context_menu.conditions.always_enabled',
    listRules(ENABLED),
  ),
);
