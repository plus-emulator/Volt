import { LARGEST_INTEGER, SMALLEST_INTEGER } from '../integer-limits.ts';
import { ownWords } from '../wired-fields/field-text.ts';
import { number, type NumberRange } from '../wired-fields/number-fields.tsx';
import { note } from '../wired-fields/note.tsx';
import { enabledWhen, section, shownWhen } from '../wired-fields/section.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { NUMBERS } from './leaderboard-record.ts';
import styles from './leaderboard.module.css';

const LONGEST_SHIFT = 32;

const place = (at: number, name: string, range: NumberRange): WiredField =>
  number(at, ownWords(name), { ...range, width: 32 });

const WHOLE = { least: SMALLEST_INTEGER, most: LARGEST_INTEGER };
const TileX = place(NUMBERS.tileX, 'X', WHOLE);
const TileY = place(NUMBERS.tileY, 'Y', WHOLE);
const Shift = place(NUMBERS.shift, 'X offset', { least: -LONGEST_SHIFT, most: LONGEST_SHIFT });
const Altitude = place(NUMBERS.altitude, 'Altitude', WHOLE);

const readRankingId = ({ box }: WiredForm): number | undefined => box.suggestions.leaderboard?.rankingId;
const hasRoomView = (form: WiredForm): boolean => readRankingId(form) !== undefined;

const placeFields: WiredField = (props) => (
  <div class={styles['numbers']}>
    <span>{props.form.text('wiredfurni.params.variable_leaderboard.location.tile')}</span>
    <TileX form={props.form} />
    <span>-</span>
    <TileY form={props.form} />
    <span class={styles['second']}>{props.form.text('wiredfurni.params.variable_leaderboard.location.offset')}</span>
    <Shift form={props.form} />
    <span>-</span>
    <Altitude form={props.form} />
  </div>
);

export const leaderboardPlace = section('wiredfurni.params.variable_leaderboard.section.location', [
  shownWhen((form) => !hasRoomView(form), [note('wiredfurni.params.variable_leaderboard.location.unavailable')]),
  shownWhen((form) => readRankingId(form) === 0, [note('wiredfurni.params.variable_leaderboard.location.drag_status')]),
  shownWhen(
    (form) => (readRankingId(form) ?? 0) > 0,
    [note('wiredfurni.params.variable_leaderboard.location.drag_published')],
  ),
  enabledWhen(hasRoomView, [placeFields]),
]);
