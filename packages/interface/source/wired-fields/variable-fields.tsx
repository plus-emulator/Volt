import { NO_VARIABLE } from '@volt/world';
import {
  type AmountRow,
  hasVariableOption,
  listVariables,
  type VariableNeeds,
  type VariableRow,
} from './amount-row.ts';
import type { FieldText } from './field-text.ts';
import { createMemo, createSignal, untrack } from 'solid-js';
import { VariableChooser } from '../variable-chooser/variable-chooser.tsx';
import type { WiredField, WiredForm } from '../wired-panel/wired-form.ts';
import { WiredSelect } from '../wired-select/wired-select.tsx';
import { HolderChoice } from './holder-choice.tsx';
import { Fields, Section, section } from './section.tsx';
import { ValueInput } from './value-input.tsx';

const VARIABLE_TITLE = 'wiredfurni.params.variables.variable_selection';

const VariableSelect = (props: { readonly form: WiredForm; readonly wanted: VariableNeeds }) => {
  const variables = createMemo(() => listVariables(props.form, props.wanted));
  return (
    <VariableChooser
      title={props.form.text(VARIABLE_TITLE)}
      variables={variables()}
      chosenId={props.form.readVariable(props.wanted.slot)}
      canChoose={(offered) => !props.wanted.need || offered[props.wanted.need]}
      onChoose={(chosen) => props.form.writeVariable(props.wanted.slot, chosen?.id ?? NO_VARIABLE)}
    />
  );
};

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

export const amountInput =
  (row: AmountRow, title: FieldText): WiredField =>
  (props) => <ValueInput form={props.form} row={row} title={props.form.text(title)} />;

export const amount = (row: AmountRow, title: FieldText = 'wiredfurni.params.variables.reference_value'): WiredField =>
  section(title, [amountInput(row, title)]);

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
