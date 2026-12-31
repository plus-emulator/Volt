import { NO_VARIABLE, type WiredVariable } from '@volt/world';
import type { FieldText } from './field-text.ts';
import { createSignal, Show, untrack } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LARGEST_INTEGER } from '../integer-limits.ts';
import { NumberInput } from '../number-field/number-input.tsx';
import type { SelectOption } from '../select-field/select-field.tsx';
import type { SourceRow } from '../wired-panel/source-rows.ts';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import { HolderChoice, titleHolder } from './holder-choice.tsx';
import { check } from './plain-fields.tsx';
import { Fields, Section, section } from './section.tsx';
import { SourceStepper } from './source-stepper.tsx';
import styles from './variable-fields.module.css';

interface VariableNeeds {
  readonly slot: number;
  readonly holder?: number;
  readonly holderAt?: number;
  readonly need?: 'canBeGiven' | 'canBeWritten' | 'hasValue' | undefined;
}

interface VariableRow extends SourceRow {
  readonly slot: number;
  readonly need?: VariableNeeds['need'];
}

export interface AmountRow extends VariableRow {
  readonly optionAt: number;
  readonly firstOption?: number;
  readonly numberAt: number;
  readonly highAt?: number;
  readonly least?: number;
  readonly most?: number;
}

const USER_VARIABLE = 0;
const VARIABLE_TITLE = 'wiredfurni.params.variables.variable_selection';
const SAME_HOLDER_TITLE = 'wiredfurni.params.variables.reference_value.same_holder';

const largestNumber = (highAt: number | undefined): number =>
  highAt === undefined ? LARGEST_INTEGER : Number.MAX_SAFE_INTEGER;

const hasVariableOption = (
  form: WiredForm,
  { firstOption = 0, optionAt }: Pick<AmountRow, 'firstOption' | 'optionAt'>,
): boolean => form.readNumber(optionAt) === firstOption + 1;

const compareVariables = (first: WiredVariable, second: WiredVariable): number =>
  Number(second.type === USER_VARIABLE) - Number(first.type === USER_VARIABLE) || first.name.localeCompare(second.name);

const listVariables = (form: WiredForm, wanted: VariableNeeds): readonly SelectOption<string>[] => {
  const holder = wanted.holderAt === undefined ? wanted.holder : form.readNumber(wanted.holderAt);
  const fitting = [...form.variables().values()].filter(
    (variable) =>
      !variable.isHidden &&
      (holder === undefined || variable.holder === holder) &&
      (wanted.need === undefined || variable[wanted.need]),
  );
  return [
    { value: NO_VARIABLE, title: '' },
    ...fitting.toSorted(compareVariables).map(({ holder: ownHolder, id, name }) => ({
      value: id,
      title: holder === undefined ? `${name} (${form.text(titleHolder(ownHolder))})` : name,
    })),
  ];
};

const VariableSelect = (props: { readonly form: WiredForm; readonly wanted: VariableNeeds }) => (
  <WiredSelect
    title={props.form.text(VARIABLE_TITLE)}
    options={listVariables(props.form, props.wanted)}
    value={props.form.readVariable(props.wanted.slot)}
    onChange={(id) => props.form.writeVariable(props.wanted.slot, id)}
  />
);

export const variableSelect =
  (wanted: VariableNeeds): WiredField =>
  (props) => <VariableSelect form={props.form} wanted={wanted} />;

export const variable = (wanted: VariableNeeds, title: FieldText = VARIABLE_TITLE): WiredField =>
  section(title, [variableSelect(wanted)]);

export const variableOf =
  (row: VariableRow, extras: readonly WiredField[] = [], title: FieldText = VARIABLE_TITLE): WiredField =>
  (props) => (
    <Section title={props.form.text(title)} aside={<HolderChoice form={props.form} row={row} />}>
      <VariableSelect form={props.form} wanted={row} />
      <Fields form={props.form} fields={extras} />
    </Section>
  );

const Literal = (props: { readonly form: WiredForm; readonly row: AmountRow; readonly title: string }) => {
  const read = (): number => {
    const { highAt, numberAt } = props.row;
    return highAt === undefined ? props.form.readNumber(numberAt) : props.form.readLong(highAt, numberAt);
  };
  const write = (value: number): void => {
    const { highAt, numberAt } = props.row;
    if (highAt === undefined) props.form.writeNumber(numberAt, value);
    else props.form.writeLong(highAt, numberAt, value);
  };
  return (
    <NumberInput
      label={props.title}
      least={props.row.least ?? -largestNumber(props.row.highAt)}
      most={props.row.most ?? largestNumber(props.row.highAt)}
      value={read()}
      onChange={write}
    />
  );
};

const AmountInput = (props: { readonly form: WiredForm; readonly row: AmountRow; readonly title: string }) => {
  const hasVariable = () => hasVariableOption(props.form, props.row);
  const title = () => props.form.text('wiredfurni.params.variables.reference_value.from_variable');
  return (
    <div class={styles['amount']}>
      <Show when={hasVariable()} fallback={<Literal form={props.form} row={props.row} title={props.title} />}>
        <VariableSelect form={props.form} wanted={props.row} />
      </Show>
      <button
        class={styles['toggle']}
        type="button"
        title={title()}
        aria-label={title()}
        aria-pressed={hasVariable() ? 'true' : 'false'}
        onClick={() =>
          props.form.writeNumber(props.row.optionAt, (props.row.firstOption ?? 0) + (hasVariable() ? 0 : 1))
        }
      >
        <ArtIcon name="pick-variable" title="" />
      </button>
    </div>
  );
};

export const amount = (
  row: AmountRow,
  title: FieldText = 'wiredfurni.params.variables.reference_value',
): WiredField => {
  const SameHolder = row.sameHolderAt === undefined ? undefined : check(row.sameHolderAt, SAME_HOLDER_TITLE);
  return (props) => {
    const hasVariable = () => hasVariableOption(props.form, row);
    return (
      <Section
        title={props.form.text(title)}
        aside={
          <Show when={hasVariable()}>
            <HolderChoice form={props.form} row={row} />
          </Show>
        }
      >
        <AmountInput form={props.form} row={row} title={props.form.text(title)} />
        <Show when={hasVariable()}>
          <Fields form={props.form} fields={SameHolder && [SameHolder]} />
          <Show when={props.form.isRowUsed(row)}>
            <SourceStepper form={props.form} row={row} />
          </Show>
        </Show>
      </Section>
    );
  };
};

export const usesVariable =
  (row: Omit<AmountRow, 'title'>) =>
  (form: WiredForm): boolean =>
    hasVariableOption(form, row) && (row.sameHolderAt === undefined || form.readNumber(row.sameHolderAt) === 0);

const findSharedRoom = ({ box }: WiredForm, id: string): string =>
  box.suggestions.sharedVariables.find(({ variable: shared }) => shared.id === id)?.roomName ?? '';

export const sharedVariable =
  (slot: number): WiredField =>
  (props) => {
    const shared = () => props.form.box.suggestions.sharedVariables;
    const [roomName, setRoomName] = createSignal(
      untrack(() => findSharedRoom(props.form, props.form.readVariable(slot))),
    );
    const chooseRoom = (name: string): void => {
      setRoomName(name);
      props.form.writeVariable(slot, NO_VARIABLE);
    };
    return (
      <>
        <Section title={props.form.text('wiredfurni.params.variables.room_selection')}>
          <WiredSelect
            title={props.form.text('wiredfurni.params.variables.room_selection.tooltip')}
            options={[...new Set(shared().map((offer) => offer.roomName))].map((name) => ({
              value: name,
              title: name,
            }))}
            value={roomName()}
            onChange={chooseRoom}
          />
        </Section>
        <Section title={props.form.text('wiredfurni.params.variables.variable_ref_selection')}>
          <WiredSelect
            title={props.form.text('wiredfurni.params.variables.variable_selection.tooltip')}
            options={shared()
              .filter((offer) => offer.roomName === roomName())
              .map((offer) => ({ value: offer.variable.id, title: offer.variable.name }))}
            value={props.form.readVariable(slot)}
            onChange={(id) => props.form.writeVariable(slot, id)}
          />
        </Section>
      </>
    );
  };

export const amountInput =
  (row: AmountRow, title: FieldText): WiredField =>
  (props) => <AmountInput form={props.form} row={row} title={props.form.text(title)} />;
