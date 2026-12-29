import { CLUB_DANCES, PLAIN_DANCE, SIGNS } from '../avatar-moves.ts';
import { SelectField } from '../select-field/select-field.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { group, listOptions, when } from './plain-fields.tsx';
import { textChoice } from './text-fields.tsx';

const SIGN_ACTION = 10;
const DANCE_ACTION = 11;

const ACTIONS = [
  ...listOptions([
    'Waves',
    'Blows a kiss',
    'Laughs',
    'Gives respect',
    'Wakes up',
    'Falls idle',
    'Sits',
    'Stands up',
    'Lies down',
  ]),
  { value: SIGN_ACTION, title: 'Holds up a sign' },
  { value: DANCE_ACTION, title: 'Dances' },
  { value: 67, title: 'Thumbs up' },
];

const SIGN_CHOICES = SIGNS.map(({ title }, signNumber) => ({ value: `${signNumber}`, title }));
const DANCE_CHOICES = [PLAIN_DANCE, ...CLUB_DANCES].map(({ danceNumber, title }) => ({
  value: `dance ${danceNumber}`,
  title,
}));

const chooseAction: WiredField = (props) => (
  <SelectField
    title="What the avatar does"
    options={ACTIONS}
    value={props.form.readNumber(0)}
    onChange={(action) => props.form.change({ numbers: props.form.settings().numbers.with(0, action), text: '' })}
  />
);

export const avatarAction: WiredField = group('Action', [
  chooseAction,
  when(0, [SIGN_ACTION], [textChoice('Which sign', [{ value: '', title: 'Any sign' }, ...SIGN_CHOICES])]),
  when(0, [DANCE_ACTION], [textChoice('Which dance', [{ value: '', title: 'Any dance' }, ...DANCE_CHOICES])]),
]);
