import type { WiredBox } from '@volt/world';
import { createEffect, createMemo, Show, untrack } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { RoomControls } from '../room-controls.ts';
import { describeServerBox } from '../wired-boxes/describe-server-box.ts';
import { findDescription } from '../wired-boxes/find-description.ts';
import type { WiredDescription } from '../wired-boxes/wired-description.ts';
import type { WiredControls } from '../wired-controls.ts';
import { Fields } from '../wired-fields/section.tsx';
import scrollStyles from '../flat-scrollbar/flat-scrollbar.module.css';
import { rememberVariables } from '../variable-chooser/recent-variables.ts';
import { findWiredStyle, isHolidaySeason } from '../wired-styles.ts';
import { useWiredTexts, WiredTextProvider } from '../wired-texts.tsx';
import { BoxMenu } from './box-menu.tsx';
import { DelaySection } from './delay-section.tsx';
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
import { WiredRefusalText } from './wired-refusal-text.tsx';

interface WiredPanelProps {
  readonly box: WiredBox;
  readonly controls: RoomControls;
}

const USUAL_WIDTH = 240;

const nameBox = async (furnitureId: number, { building, room }: RoomControls): Promise<string> => {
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
}

const BoxFields = (props: BoxFieldsProps) => (
  <fieldset class={[styles['fields'], scrollStyles['flat']]} disabled={!props.canChange}>
    <Fields form={props.form} fields={props.description.fields} />
    <Show when={props.form.box.category === 'selector'}>
      <SelectorOptions form={props.form} />
    </Show>
    <PickSection form={props.form} description={props.description} canChange={props.canChange} />
    <Show when={props.form.box.category === 'action' && !props.description.isImmediate}>
      <DelaySection form={props.form} />
    </Show>
    <SourceSection form={props.form} isOpenAtFirst={props.description.hasOpenSources ?? false} />
  </fieldset>
);

const WiredEditor = (props: WiredPanelProps) => {
  const controls = props.controls.wired;
  const { preferences, wired } = controls;
  const storedStyle = followSource(preferences, (source) => source.wired.wiredStyle);
  const chosenStyle = untrack(() => findWiredStyle(storedStyle()));
  const style = chosenStyle ?? 'midnight';
  loadPanelArt(`wired-box-${style}`);
  createEffect(storedStyle, wired.close, { defer: true });
  const { box, description } = describeBox(props.box, controls);
  const rows = listSourceRows(box, description.sources);
  const form = new WiredForm({ box, controls, picking: props.controls.picking, rows, text: useWiredTexts() });
  const canChange = followSource(wired, (source) => source.canChange);
  const name = createMemo(() => nameBox(box.furnitureId, props.controls));
  if (box.suggestions.variablesHash !== undefined) controls.refreshVariables(box.suggestions.variablesHash);
  const reply = followSource(wired, (source) => source.reply);
  let isKeptOpen = false;
  createEffect(reply, (received) => {
    if (received?.kind === 'saved' && !isKeptOpen) wired.close();
    isKeptOpen = false;
  });
  const save = (): void => {
    rememberVariables(form.settings().variableIds);
    controls.save(box, form.settings());
  };
  const saveOnly = (): void => {
    isKeptOpen = true;
    save();
  };
  return (
    <Panel
      title="Wired"
      frame={style === 'light' ? 'wired' : `wired-${style}`}
      rules={{ size: [Math.trunc(USUAL_WIDTH * (description.width ?? 1)), 'auto'], isKeptInside: true }}
      onClose={wired.close}
    >
      <div class={[look['box'], palettes['palettes']]} data-wired-style={style}>
        <WiredHeading
          form={form}
          name={name()}
          description={description}
          isHoliday={chosenStyle === undefined && isHolidaySeason(new Date())}
          menu={<BoxMenu commands={listBoxCommands(form, { canChange: canChange(), onSave: saveOnly })} />}
        />
        <BoxFields form={form} description={description} canChange={canChange()} />
        <WiredRefusalText reply={reply()} />
        <WiredFooter form={form} canChange={canChange()} onSave={save} onClose={wired.close} />
      </div>
    </Panel>
  );
};

export const WiredPanel = (props: WiredPanelProps) => (
  <WiredTextProvider load={props.controls.wired.loadTexts}>
    <WiredEditor {...props} />
  </WiredTextProvider>
);
