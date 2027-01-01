import { readPlainText } from '../read-plain-text.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { FieldText, TextValues } from './field-text.ts';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import styles from './note.module.css';
import { type Fold, section } from './section.tsx';

type Tone = 'cautious' | 'alarming';

const noteIn =
  (text: FieldText, tone?: Tone, readValues?: (form: WiredForm) => TextValues): WiredField =>
  (props) => (
    <p class={styles['note']} data-tone={tone}>
      {readPlainText(props.form.text(text, readValues?.(props.form)))}
    </p>
  );

export const note = (text: FieldText): WiredField => noteIn(text);

export const noteWith = (text: FieldText, readValues: (form: WiredForm) => TextValues): WiredField =>
  noteIn(text, undefined, readValues);

export const menuLink =
  (place: string): WiredField =>
  (props) => (
    <div class={styles['link']}>
      <LinkButton onPress={() => props.form.controls.wired.openMenu(place)}>
        {props.form.text('wiredfurni.view_in_menu')}
      </LinkButton>
    </div>
  );

export const caution = (text: FieldText): WiredField => noteIn(text, 'cautious');

export const usage = (text: FieldText, fold: Fold = 'expanded'): WiredField =>
  section('wiredfurni.params.general_box_info', [note(text)], fold);

export const warning = (text: FieldText): WiredField =>
  section('wiredfurni.params.general_box_warning', [noteIn(text, 'alarming')], 'expanded');
