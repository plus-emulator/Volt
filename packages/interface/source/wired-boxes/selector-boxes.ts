import { ownWords } from '../wired-fields/field-text.ts';
import { FURNITURE_HOLDER, PLAYER_HOLDER } from '@volt/world';
import { area } from '../wired-fields/area-field.tsx';
import { avatarAction } from '../wired-fields/avatar-action-field.tsx';
import { namedNumber, number, slider } from '../wired-fields/number-fields.tsx';
import { check, checks, keptRows, radioRows, radios, titled } from '../wired-fields/plain-fields.tsx';
import { rowAtEnd, section } from '../wired-fields/section.tsx';
import { names } from '../wired-fields/text-fields.tsx';
import { nearbyTiles } from '../wired-fields/tile-field.tsx';
import { variable } from '../wired-fields/variable-fields.tsx';
import { MATCHED_VALUE, matchedValue } from './matched-value.ts';
import { groupChoice } from './player-fields.ts';
import { carriedItem } from '../wired-fields/carried-item-field.tsx';
import { ANY_TEAM, AVATAR_KINDS, CARRIED_ITEMS, compare, TARGET_HOLDERS } from './shared-choices.ts';
import { describe, describeWith, type WiredDescriptions } from './wired-description.ts';

const SHIFT = { least: -64, most: 64, width: 28 };
const LONGEST_NAMES = 1000;
const MOST_STACKS = 20;

const neighbourhood = () =>
  describeWith(
    {
      sources: [
        {
          title: 'wiredfurni.params.sources.merged.title.neighborhood',
          holderAt: 0,
          furniture: 0,
          player: 0,
          holders: TARGET_HOLDERS,
        },
      ],
      hasOpenSources: true,
      hasPicksInSources: true,
    },
    section('wiredfurni.params.neighborhood_selection', [
      nearbyTiles({ at: 3, referenceAt: [1, 2] }),
      rowAtEnd(namedNumber(1, ownWords('x:'), SHIFT), namedNumber(2, ownWords('y:'), SHIFT)),
    ]),
  );

const matching = (holder: number) =>
  describeWith({ sources: [MATCHED_VALUE], hasPicksInSources: true }, variable({ slot: 0, holder }), ...matchedValue);

export const SELECTOR_BOXES: WiredDescriptions = {
  0: describe(checks('wiredfurni.params.select_options', [check(0, 'wiredfurni.params.state_match')])),
  1: describeWith({ hasPicks: () => true }),
  2: describe(radios('wiredfurni.params.usertype', 0, AVATAR_KINDS)),
  3: describe(section('wiredfurni.params.team', [radioRows(0, ANY_TEAM, 2)])),
  4: describe(
    radios(
      'wiredfurni.params.selection_type',
      0,
      titled([0, 1, 2, 3], (value) => `wiredfurni.params.onfurni.${value}`),
    ),
  ),
  5: describe(),
  6: neighbourhood(),
  7: describe(area),
  8: describe(),
  9: describe(...avatarAction),
  10: describe(),
  11: describe(names('wiredfurni.params.enter_names', LONGEST_NAMES)),
  12: neighbourhood(),
  13: describe(area),
  14: describe(carriedItem('wiredfurni.tooltip.handitem', CARRIED_ITEMS)),
  15: describe(groupChoice),
  16: describe(compare(1), slider('wiredfurni.params.setaltitude', 0, { least: 0, most: 8000, scale: 0.01 })),
  17: matching(FURNITURE_HOLDER),
  18: matching(PLAYER_HOLDER),
  19: describe(
    radios(
      'wiredfurni.params.remote_selection.type',
      0,
      titled([0, 1], (value) => `wiredfurni.params.remote_selection.type.${value}`),
    ),
    section('wiredfurni.params.remote_selection.filter', [
      keptRows(
        [
          { value: 0, title: 'wiredfurni.params.remote_selection.filter.0' },
          {
            value: 1,
            title: 'wiredfurni.params.remote_selection.filter.1',
            beside: [
              number(1, 'wiredfurni.params.remote_selection.filter.1', { least: 0, most: MOST_STACKS, width: 48 }),
            ],
          },
        ],
        {
          read: (form) => (form.readNumber(1) === 0 ? 0 : 1),
          write: (form, mode) => form.writeNumber(1, mode),
        },
      ),
    ]),
  ),
};
