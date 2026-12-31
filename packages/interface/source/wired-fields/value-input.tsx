import { createMemo, createUniqueId, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import textStyles from '../text-field/text-field.module.css';
import { VariableList } from '../variable-chooser/variable-list.tsx';
import { HolderChoice, nameHolder, titleHolder } from './holder-choice.tsx';
import { check } from './plain-fields.tsx';
import { Section } from './section.tsx';
import { SourceStepper } from './source-stepper.tsx';
import { hasVariableOption } from './amount-row.ts';
import { createTyping, type ValueInputProps } from './create-typing.ts';
import styles from './value-input.module.css';

interface IconProps extends Pick<ValueInputProps, 'form'> {
  readonly listId: string;
  readonly holder: number | undefined;
}

const POPUP_TITLE = 'wiredfurni.params.variables.reference_value.popup';
const SAME_HOLDER_TITLE = 'wiredfurni.params.variables.reference_value.same_holder';

const HolderSign = (props: Pick<ValueInputProps, 'form'> & { readonly holder: number }) => (
  <span
    class={styles['holder']}
    data-holder={nameHolder(props.holder)}
    title={props.form.text(titleHolder(props.holder))}
  >
    <ArtIcon name={`source-${nameHolder(props.holder)}`} title="" />
  </span>
);

const HolderFields = (props: Pick<ValueInputProps, 'form' | 'row'>) => {
  const sameHolderField = createMemo(() =>
    props.row.sameHolderAt === undefined ? undefined : check(props.row.sameHolderAt, SAME_HOLDER_TITLE),
  );
  const hasSameHolder = () =>
    props.row.sameHolderAt !== undefined && props.form.readNumber(props.row.sameHolderAt) === 1;
  return (
    <div class={styles['extras']}>
      <fieldset disabled={hasSameHolder()}>
        <Section
          hasRuler={false}
          title={props.form.text('wiredfurni.params.sources.merged.title.variables')}
          aside={<HolderChoice form={props.form} row={props.row} />}
        >
          <SourceStepper form={props.form} row={props.row} />
        </Section>
      </fieldset>
      <Show when={sameHolderField()} keyed>
        {(Field) => (
          <div class={styles['same']}>
            <Field form={props.form} />
          </div>
        )}
      </Show>
    </div>
  );
};

const ValueIcons = (props: IconProps) => {
  const title = () => props.form.text(POPUP_TITLE);
  return (
    <div class={styles['icons']}>
      <Show when={props.holder !== undefined && { id: props.holder }}>
        {(shown) => <HolderSign form={props.form} holder={shown().id} />}
      </Show>
      <button class={styles['opener']} type="button" title={title()} aria-label={title()} popovertarget={props.listId}>
        <ArtIcon name="pick-variable" title="" />
      </button>
    </div>
  );
};

export const ValueInput = (props: ValueInputProps) => {
  const listId = createUniqueId();
  const typing = createTyping(props);
  const holder = () => {
    const { holderAt, holders = [] } = props.row;
    if (holderAt === undefined || holders.length < 2 || !hasVariableOption(props.form, props.row)) return undefined;
    return { id: props.form.readNumber(holderAt) };
  };
  return (
    <div
      class={styles['value']}
      data-faulty={typing.problem() ? '' : undefined}
      style={{ 'anchor-name': `--${listId}` }}
    >
      <input
        class={[textStyles['field'], styles['typed']]}
        type="text"
        aria-label={props.title}
        aria-invalid={typing.problem() ? 'true' : undefined}
        autocomplete="off"
        data-has-holder={holder() ? '' : undefined}
        value={typing.words()}
        onInput={(event) => typing.type(event.currentTarget.value)}
        onChange={typing.settle}
      />
      <ValueIcons form={props.form} listId={listId} holder={holder()?.id} />
      <Show when={typing.problem()}>
        {(problem) => (
          <span class={styles['problem']} role="alert">
            {props.form.text(problem())}
          </span>
        )}
      </Show>
      <VariableList
        isBelow
        listId={listId}
        title={props.form.text(POPUP_TITLE)}
        variables={typing.variables()}
        chosen={typing.chosen()}
        canChoose={typing.canChoose}
        onChoose={typing.pick}
      >
        <HolderFields form={props.form} row={props.row} />
      </VariableList>
    </div>
  );
};
