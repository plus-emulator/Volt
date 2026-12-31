import { type FieldText, filled } from '../wired-fields/field-text.ts';
import { PLAYER_HOLDER } from '@volt/world';
import { note, usage } from '../wired-fields/note.tsx';
import { number } from '../wired-fields/number-fields.tsx';
import { bitRows, check, checks, menu, radios, select, titled } from '../wired-fields/plain-fields.tsx';
import { enabledWhen, section, when } from '../wired-fields/section.tsx';
import { messageBox } from '../wired-fields/text-fields.tsx';
import { amount, variableSelect } from '../wired-fields/variable-fields.tsx';
import { furnitureRow, playerRow } from '../wired-panel/source-rows.ts';
import { hasAmount, OPERATIONS } from './operations.ts';
import { referTo, TARGET_HOLDERS } from './shared-choices.ts';
import { describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_EFFECT = 60_000;
const SHORTEST_EFFECT = 1000;
const LONGEST_SPEECH = 400;
const LOOSE_TRAX_PACKS = [80, 81];

const TRAX_PACKS = [...Array.from({ length: 72 }, (_unused, position) => position + 1), ...LOOSE_TRAX_PACKS].map(
  (pack) => ({ value: pack, title: filled('wiredfurni.params.trax_sound.pack_name', { id: pack }) }),
);

const viewers = playerRow(0, 'wiredfurni.params.cinematic.viewers');

const subject = (title: FieldText, holderAt: number) => ({
  sources: [{ title, holderAt, furniture: 0, player: 1, holders: TARGET_HOLDERS }, viewers],
  hasOpenSources: true,
  hasPicksInSources: true,
});

const lightVariable = (optionAt: number, slot: number, most: number) =>
  referTo({
    optionAt,
    numberAt: optionAt + 1,
    holderAt: optionAt + 2,
    slot,
    furniture: slot,
    player: slot + 1,
    need: 'hasValue',
    least: slot,
    most,
    isUsed: (form) => form.readNumber(0) === 0 && form.readNumber(optionAt) === 1,
  });

const darkness = lightVariable(1, 0, 100);

const radius = lightVariable(4, 1, 25);

const speechOperand = referTo({
  optionAt: 7,
  numberAt: 8,
  holderAt: 9,
  slot: 1,
  furniture: 1,
  player: 2,
  need: 'hasValue',
  isUsed: (form) => hasAmount(form.readNumber(6)) && form.readNumber(7) === 1,
});

const sample = referTo({
  optionAt: 1,
  numberAt: 2,
  holderAt: 3,
  slot: 0,
  furniture: 1,
  player: 1,
  need: 'hasValue',
  least: 1,
  most: 9,
});

const speech = subject('wiredfurni.params.cinematic.speech.speakers', 0);

export const SCENE_ACTION_BOXES: WiredDescriptions = {
  79: describeWith(
    {
      sources: [
        darkness,
        radius,
        {
          title: 'wiredfurni.params.darkness.target',
          holderAt: 10,
          furniture: 2,
          player: 3,
          holders: TARGET_HOLDERS,
          isUsed: (form) => form.readNumber(0) === 0,
        },
        viewers,
      ],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    menu(
      'wiredfurni.params.darkness.action',
      0,
      titled([0, 1], (value) => `wiredfurni.params.darkness.action.${value}`),
    ),
    when(
      0,
      [0],
      [
        section('wiredfurni.params.darkness.light', [
          amount(darkness, 'wiredfurni.params.darkness.amount'),
          amount(radius, 'wiredfurni.params.darkness.radius'),
        ]),
        menu(
          'wiredfurni.params.darkness.shape',
          7,
          titled([0, 1, 2, 3], (value) => `wiredfurni.params.darkness.shape.${value}`),
        ),
        menu(
          'wiredfurni.params.darkness.edge',
          8,
          titled([0, 1, 2], (value) => `wiredfurni.params.darkness.edge.${value}`),
        ),
      ],
    ),
    menu(
      'wiredfurni.params.darkness.transition',
      9,
      titled([0, 1], (value) => `wiredfurni.params.darkness.transition.${value}`),
    ),
  ),
  80: describeWith(
    { ...speech, sources: [...speech.sources, speechOperand], width: 1.5 },
    usage('wiredfurni.params.cinematic.speech.usage', 'folded'),
    messageBox({ longest: LONGEST_SPEECH }),
    checks('wiredfurni.params.cinematic.speech.lifetime', [
      check(4, 'wiredfurni.params.cinematic.speech.show_next', {
        beside: [
          number(5, 'wiredfurni.params.cinematic.speech.show_next', { least: 0, most: LONGEST_EFFECT, width: 73 }),
        ],
      }),
      check(1, 'wiredfurni.params.cinematic.speech.timeout', {
        beside: [
          number(2, 'wiredfurni.params.cinematic.speech.timeout', {
            least: SHORTEST_EFFECT,
            most: LONGEST_EFFECT,
            width: 73,
          }),
        ],
      }),
    ]),
    section('wiredfurni.params.cinematic.speech.visual_settings', [
      check(3, 'wiredfurni.params.cinematic.speech.reveal'),
      note('wiredfurni.params.cinematic.speech.speaker_side'),
      select(
        10,
        'wiredfurni.params.cinematic.speech.speaker_side',
        titled([0, 1], (value) => `wiredfurni.params.cinematic.speech.speaker_side.${value}`),
      ),
    ]),
    section(
      'wiredfurni.params.cinematic.speech.completion',
      [
        note('wiredfurni.params.cinematic.speech.completion.info'),
        variableSelect({ slot: 0, holder: PLAYER_HOLDER, need: 'canBeWritten' }),
        select(6, 'wiredfurni.params.variables.operation', OPERATIONS),
        enabledWhen((form) => hasAmount(form.readNumber(6)), [amount(speechOperand)]),
        note('wiredfurni.params.cinematic.speech.completion.when'),
        bitRows(11, [
          { value: 0, title: 'wiredfurni.params.cinematic.speech.completion.next' },
          { value: 1, title: 'wiredfurni.params.cinematic.speech.completion.timeout' },
          { value: 2, title: 'wiredfurni.params.cinematic.speech.completion.replaced' },
          { value: 3, title: 'wiredfurni.params.cinematic.speech.completion.wired' },
          { value: 4, title: 'wiredfurni.params.cinematic.speech.completion.speaker_left' },
        ]),
      ],
      'folded',
    ),
  ),
  85: describeWith(
    {
      sources: [
        furnitureRow(0, 'wiredfurni.params.trax_sound.custom_pack', (form) => form.readNumber(4) === 1),
        playerRow(0, 'wiredfurni.params.trax_sound.audience', (form) => form.readNumber(5) === 1),
        sample,
      ],
      hasPicksInSources: true,
    },
    radios('wiredfurni.params.trax_sound.pack_source', 4, [
      {
        value: 0,
        title: 'wiredfurni.params.trax_sound.configured',
        below: [
          select(0, 'wiredfurni.params.trax_sound.pack_source', TRAX_PACKS),
          note('wiredfurni.params.trax_sound.pack_required'),
        ],
      },
      { value: 1, title: 'wiredfurni.params.trax_sound.custom_pack' },
    ]),
    amount(sample, 'wiredfurni.params.trax_sound.sample'),
    radios('wiredfurni.params.trax_sound.audience', 5, [
      { value: 0, title: 'wiredfurni.params.trax_sound.everyone' },
      { value: 1, title: 'wiredfurni.params.trax_sound.custom_audience' },
    ]),
  ),
  86: describeWith(speech),
};
