import { createSignal, type Element as SolidElement, For, onCleanup, Show, untrack } from 'solid-js';
import type { FieldText } from './field-text.ts';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { WiredTextKey } from '../window-text-keys/wired-text-keys.ts';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import styles from './section.module.css';

export type Fold = 'folded' | 'expanded';

interface SectionProps {
  readonly title: string;
  readonly beside?: SolidElement;
  readonly aside?: SolidElement;
  readonly fold?: Fold | undefined;
  readonly hasRuler?: boolean;
  readonly children: SolidElement;
}

export const Section = (props: SectionProps) => {
  const [isOpen, setIsOpen] = createSignal(untrack(() => props.fold !== 'folded'));
  return (
    <section class={styles['section']} data-plain={props.hasRuler === false ? '' : undefined}>
      <div class={styles['head']}>
        <h4 class={styles['title']}>{props.title}</h4>
        {props.beside}
        <div class={styles['aside']}>
          {props.aside}
          <Show when={props.fold}>
            <button
              class={styles['fold']}
              type="button"
              aria-label={props.title}
              aria-expanded={isOpen() ? 'true' : 'false'}
              onClick={() => setIsOpen(!isOpen())}
            >
              <ArtIcon name={isOpen() ? 'section-open' : 'section-folded'} title={isOpen() ? '▴' : '▾'} />
            </button>
          </Show>
        </div>
      </div>
      <Show when={isOpen()}>{props.children}</Show>
    </section>
  );
};

export const Fields = (props: { readonly form: WiredForm; readonly fields: readonly WiredField[] | undefined }) => (
  <For each={props.fields ?? []}>{(Field) => <Field form={props.form} />}</For>
);

export const section =
  (title: FieldText, fields: readonly WiredField[], fold?: Fold): WiredField =>
  (props) => (
    <Section title={props.form.text(title)} fold={fold}>
      <Fields form={props.form} fields={fields} />
    </Section>
  );

const lineUp =
  (line: string | undefined) =>
  (...fields: readonly WiredField[]): WiredField =>
  (props) => (
    <div class={line}>
      <Fields form={props.form} fields={fields} />
    </div>
  );

export const row = lineUp(styles['row']);

export const rowAtEnd = lineUp(styles['end']);

export const shownWhen =
  (isShown: (form: WiredForm) => boolean, fields: readonly WiredField[]): WiredField =>
  (props) => (
    <Show when={isShown(props.form)}>
      <Fields form={props.form} fields={fields} />
    </Show>
  );

export const when = (at: number, values: readonly number[], fields: readonly WiredField[]): WiredField =>
  shownWhen((form) => values.includes(form.readNumber(at)), fields);

export const refusedFor =
  (findFault: (form: WiredForm) => FieldText | undefined): WiredField =>
  (props) => {
    onCleanup(props.form.watchFault(() => findFault(props.form)));
    return undefined;
  };

export const refusedWhen = (isFaulty: (form: WiredForm) => boolean, fault: WiredTextKey): WiredField =>
  refusedFor((form) => (isFaulty(form) ? fault : undefined));

export const enabledWhen =
  (isEnabled: (form: WiredForm) => boolean, fields: readonly WiredField[]): WiredField =>
  (props) => (
    <fieldset class={styles['group']} disabled={!isEnabled(props.form)}>
      <Fields form={props.form} fields={fields} />
    </fieldset>
  );
