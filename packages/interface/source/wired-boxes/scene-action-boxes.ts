import { PLAYER_HOLDER } from '@volt/world';
import { traxField } from '../trax-field/trax-field.tsx';
import { note, usage } from '../wired-fields/note.tsx';
import { number } from '../wired-fields/number-fields.tsx';
import { bitRows, check, checks, menu, radios, select, titled } from '../wired-fields/plain-fields.tsx';
import { enabledWhen, section, when } from '../wired-fields/section.tsx';
import { messageBox } from '../wired-fields/message-field.tsx';
import { amount, variableSelect } from '../wired-fields/variable-fields.tsx';
import { furnitureRow, playerRow } from '../wired-panel/source-rows.ts';
import { hasAmount, OPERATIONS } from './operations.ts';
import { LONGEST_EFFECT, referTo, SHORTEST_EFFECT } from './shared-choices.ts';
import { targetRow, VIEWERS, watchedTarget } from './shared-sources.ts';
import { describeWith, type WiredDescriptions } from './wired-description.ts';

const LONGEST_SPEECH = 400;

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

const speech = watchedTarget('wiredfurni.params.cinematic.speech.speakers', 0);

export const SCENE_ACTION_BOXES: WiredDescriptions = {
  79: describeWith(
    {
      sources: [
        darkness,
        radius,
        {
          ...targetRow('wiredfurni.params.darkness.target', 10, [2, 3]),
          isUsed: (form) => form.readNumber(0) === 0,
        },
        VIEWERS,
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
    messageBox({ longest: LONGEST_SPEECH, height: 58 }),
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
    traxField({ ...sample, packAt: 0, packSourceAt: 4 }),
    radios('wiredfurni.params.trax_sound.pack_source', 4, [
      {
        value: 0,
        title: 'wiredfurni.params.trax_sound.configured',
        below: [note('wiredfurni.params.trax_sound.pack_required')],
      },
      { value: 1, title: 'wiredfurni.params.trax_sound.custom_pack' },
    ]),
    radios('wiredfurni.params.trax_sound.audience', 5, [
      { value: 0, title: 'wiredfurni.params.trax_sound.everyone' },
      { value: 1, title: 'wiredfurni.params.trax_sound.custom_audience' },
    ]),
  ),
  86: describeWith(speech),
};
