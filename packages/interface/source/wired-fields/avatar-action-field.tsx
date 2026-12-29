import { SelectField } from '../select-field/select-field.tsx';
import type { WiredField } from '../wired-panel/wired-form.ts';
import { group, listOptions, when } from './plain-fields.tsx';
import { textChoice } from './text-fields.tsx';

const SIGN_ACTION = 10;
const DANCE_ACTION = 11;
const SIGN_TITLES = [...Array.from({ length: 11 }, (_unused, sign) => `${sign}`), 'Heart', 'Skull', 'Exclamation mark'];
const OTHER_SIGN_TITLES = ['Football', 'Smile', 'Red card', 'Yellow card'];
const DANCE_TITLES = ['Dance', 'Pogo Mogo', 'Duck Funk', 'The Rollie'];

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

const SIGNS = [...SIGN_TITLES, ...OTHER_SIGN_TITLES].map((title, sign) => ({ value: `${sign}`, title }));
const DANCES = DANCE_TITLES.map((title, position) => ({ value: `dance ${position + 1}`, title }));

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
  when(0, [SIGN_ACTION], [textChoice('Which sign', [{ value: '', title: 'Any sign' }, ...SIGNS])]),
  when(0, [DANCE_ACTION], [textChoice('Which dance', [{ value: '', title: 'Any dance' }, ...DANCES])]),
]);
