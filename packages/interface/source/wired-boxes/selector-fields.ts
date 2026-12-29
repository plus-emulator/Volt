import { choice, when } from '../wired-fields/plain-fields.tsx';
import { longNumber } from '../wired-fields/special-fields.tsx';
import { variable } from '../wired-fields/variable-fields.tsx';
import { ALL_COMPARISONS } from './shared-choices.ts';
import type { WiredField } from '../wired-panel/wired-form.ts';

export const matchVariable = (ownHolder: number): readonly WiredField[] => [
  choice(1, 'Its value', [
    { value: 0, title: 'Can be anything' },
    { value: 1, title: 'Is compared with a number' },
    { value: 2, title: 'Is compared with a variable' },
  ]),
  when(1, [1, 2], [choice(0, 'The value is', ALL_COMPARISONS)]),
  when(1, [1], [longNumber(2, 3, 'Number')]),
  when(
    1,
    [2],
    [
      variable('Compare with', {
        slot: 1,
        at: 4,
        furniture: 0,
        player: 0,
        need: 'hasValue',
        sameHolderAt: 5,
        sameHolder: ownHolder,
      }),
    ],
  ),
];
