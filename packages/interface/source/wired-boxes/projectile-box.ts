import { bits, check, choice, group, listOptions, number, when } from '../wired-fields/plain-fields.tsx';
import { furniture, players } from '../wired-fields/source-fields.tsx';
import { amount } from '../wired-fields/variable-fields.tsx';
import { describe } from './wired-description.ts';

export const PROJECTILE = describe(
  'Projectile',
  furniture(0, 'Which projectile'),
  check(0, 'Turn the projectile where it flies'),
  when(
    0,
    [1],
    [
      choice(1, 'Directions', listOptions(['Eight, straight', 'Eight, spread', 'Four, first way', 'Four, second way'])),
      number(10, 'Turn it further by', { least: 0, most: 7 }),
    ],
  ),
  group('Time', [
    check(2, 'A longer way takes longer'),
    when(
      2,
      [1],
      [
        amount('Milliseconds per tile', {
          optionAt: 3,
          numberAt: 4,
          at: 5,
          slot: 0,
          furniture: 1,
          player: 0,
          least: 1,
          most: 100_000,
        }),
        check(6, 'Count tiles towards ↘'),
        check(7, 'Count tiles towards ↙'),
        check(8, 'Count height'),
        number(9, 'Milliseconds less for each tile', { least: 0, most: 100_000 }),
      ],
    ),
  ]),
  group('Way', [
    choice(14, 'Fly', listOptions(['To the target', 'Past the target', 'Always as far'])),
    when(
      14,
      [1, 2],
      [
        amount('Tiles', {
          optionAt: 15,
          numberAt: 16,
          at: 17,
          slot: 1,
          furniture: 2,
          player: 2,
          least: -64,
          most: 64,
        }),
      ],
    ),
    number(18, 'Curve, 0 for straight', { least: -1000, most: 1000 }),
  ]),
  group('Shooter', [
    players(1, 'Who shoots'),
    check(12, 'Turn the shooter towards the target'),
    check(13, 'The shooter hops while shooting sideways'),
  ]),
  bits(
    11,
    'Variables of the projectile',
    listOptions([
      'Tiles travelled',
      'Avatars hit',
      'Furniture hit',
      'Shown tile towards ↘',
      'Shown tile towards ↙',
      'Shown height',
      'Whether it flies',
      'Shown position',
    ]),
  ),
);
