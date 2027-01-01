import { readPlainText } from '../read-plain-text.ts';
import type { FieldText } from './field-text.ts';
import type { WiredField } from '../wired-panel/wired-form.ts';
import styles from './note.module.css';
import { type Fold, section } from './section.tsx';

type Tone = 'cautious' | 'alarming';

const noteIn =
  (text: FieldText, tone?: Tone): WiredField =>
  (props) => (
    <p class={styles['note']} data-tone={tone}>
      {readPlainText(props.form.text(text))}
    </p>
  );

export const note = (text: FieldText): WiredField => noteIn(text);

export const caution = (text: FieldText): WiredField => noteIn(text, 'cautious');

export const usage = (text: FieldText, fold: Fold = 'expanded'): WiredField =>
  section('wiredfurni.params.general_box_info', [note(text)], fold);

export const warning = (text: FieldText): WiredField =>
  section('wiredfurni.params.general_box_warning', [noteIn(text, 'alarming')], 'expanded');
