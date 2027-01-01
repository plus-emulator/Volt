import type { WiredBox } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { describeServerBox } from '../wired-boxes/describe-server-box.ts';
import { findDescription } from '../wired-boxes/find-description.ts';
import type { WiredDescription } from '../wired-boxes/wired-description.ts';
import type { WiredControls } from '../wired-controls.ts';
import { Fields } from '../wired-fields/section.tsx';
import scrollStyles from '../flat-scrollbar/flat-scrollbar.module.css';
import { findBoxFrame, type WiredStyle } from '../wired-styles.ts';
import { useWiredTexts, WiredTextProvider, type WiredTextReader } from '../wired-texts.tsx';
import { BoxMenu } from './box-menu.tsx';
import { DelaySection } from './delay-section.tsx';
import { followBoxStyle } from './follow-box-style.ts';
import { followSaving } from './follow-saving.ts';
import { listBoxCommands } from './list-box-commands.ts';
import look from './box-look.module.css';
import palettes from './box-palettes.module.css';
import { PickSection } from './pick-section.tsx';
import { SelectorOptions } from './selector-options.tsx';
import { listSourceRows } from './source-rows.ts';
import { SourceSection } from './source-section.tsx';
import { WiredFooter } from './wired-footer.tsx';
import { WiredForm } from './wired-form.ts';
import { WiredHeading } from './wired-heading.tsx';
import styles from './wired-panel.module.css';

interface WiredPanelProps {
  readonly box: WiredBox;
  readonly controls: Pick<
    HotelControls,
    'announcements' | 'building' | 'groups' | 'picking' | 'preferences' | 'room' | 'wired' | 'wiredRoom'
  >;
}

const USUAL_WIDTH = 240;

const nameBox = async (
  furnitureId: number,
  { building, room }: Pick<HotelControls, 'building' | 'room'>,
): Promise<string> => {
  const describe = await building.loadDescriber();
  const box = room.floorFurniture.get(furnitureId);
  return box ? describe({ kind: 'floor', typeId: box.typeId }).title : '';
};

const describeBox = (box: WiredBox, controls: WiredControls) =>
  describeServerBox(box, controls.readServerForms()) ?? { box, description: findDescription(box) };

interface BoxFieldsProps {
  readonly form: WiredForm;
  readonly description: WiredDescription;
  readonly canChange: boolean;
  readonly isPastingInto: boolean;
}

const BoxFields = (props: BoxFieldsProps) => (
  <fieldset class={[styles['fields'], scrollStyles['flat']]} disabled={!props.canChange}>
    <Fields form={props.form} fields={props.description.fields} />
    <Show when={props.form.box.category === 'selector'}>
      <SelectorOptions form={props.form} />
    </Show>
    <PickSection {...props} />
    <Show when={props.form.box.category === 'action' && !props.description.isImmediate}>
      <DelaySection form={props.form} />
    </Show>
    <SourceSection form={props.form} isOpenAtFirst={props.description.hasOpenSources ?? false} />
  </fieldset>
);

const openForm = (props: WiredPanelProps, style: WiredStyle, text: WiredTextReader) => {
  const { box, description } = describeBox(props.box, props.controls.wired);
  const form = new WiredForm({
    box,
    controls: props.controls,
    rows: listSourceRows(box, description.sources),
    style,
    text,
  });
  return { description, form };
};

const WiredEditor = (props: WiredPanelProps) => {
  const controls = props.controls.wired;
  const { wired } = controls;
  const { isHoliday, style } = followBoxStyle(props.controls);
  const { description, form } = openForm(props, style, useWiredTexts());
  const { box } = form;
  const canChange = followSource(wired, (source) => source.canChange);
  const name = createMemo(() => nameBox(box.furnitureId, props.controls));
  if (box.suggestions.variablesHash !== undefined) controls.commands.refreshVariables(box.suggestions.variablesHash);
  const reply = followSource(wired, (source) => source.reply);
  const { isPastingInto, isSaving, save, saveAndStay, setIsPastingInto } = followSaving(form, reply);
  return (
    <Panel
      title="Wired"
      frame={findBoxFrame(style)}
      rules={{ size: [Math.trunc(USUAL_WIDTH * (form.width() ?? description.width ?? 1)), 'auto'], isKeptInside: true }}
      onClose={controls.commands.close}
    >
      <div class={[look['box'], palettes['palettes']]} data-wired-style={style}>
        <WiredHeading
          form={form}
          name={name()}
          description={description}
          isHoliday={isHoliday}
          menu={
            <BoxMenu
              commands={listBoxCommands(form, {
                canChange: canChange(),
                isPastingInto: isPastingInto(),
                onPasteInto: setIsPastingInto,
                onSave: saveAndStay,
              })}
            />
          }
        />
        <Show when={form.revision()} keyed>
          <BoxFields form={form} description={description} canChange={canChange()} isPastingInto={isPastingInto()} />
        </Show>
        <WiredFooter
          form={form}
          canChange={canChange() && !isSaving()}
          onSave={save}
          onClose={controls.commands.close}
        />
      </div>
    </Panel>
  );
};

export const WiredPanel = (props: WiredPanelProps) => (
  <WiredTextProvider load={props.controls.wired.loadTexts}>
    <WiredEditor {...props} />
  </WiredTextProvider>
);
