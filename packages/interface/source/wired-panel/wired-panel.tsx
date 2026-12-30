import type { WiredBox } from '@volt/world';
import { createEffect, For, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { findDescription } from '../wired-boxes/find-description.ts';
import { describeServerBox } from '../wired-boxes/describe-server-box.ts';
import type { RoomPicking } from '../room-picking.ts';
import type { WiredControls } from '../wired-controls.ts';
import { CategoryFields } from './category-fields.tsx';
import { PickFields } from './pick-fields.tsx';
import { WiredForm } from './wired-form.ts';
import { WiredHeading } from './wired-heading.tsx';
import styles from './wired-panel.module.css';
import { WiredRefusalText } from './wired-refusal-text.tsx';

interface WiredPanelProps {
  readonly picking: RoomPicking;
  readonly box: WiredBox;
  readonly controls: WiredControls;
}

export const WiredPanel = (props: WiredPanelProps) => {
  loadPanelArt('wired');
  const { wired } = props.controls;
  const { box, description } = describeServerBox(props.box, props.controls.readServerForms()) ?? {
    box: props.box,
    description: findDescription(props.box),
  };
  const form = new WiredForm({ box, controls: props.controls, picking: props.picking });
  const canChange = followSource(wired, (source) => source.canChange);
  if (box.suggestions.variablesHash !== undefined) props.controls.refreshVariables(box.suggestions.variablesHash);
  const reply = followSource(wired, (source) => source.reply);
  createEffect(reply, (received) => {
    if (received?.kind === 'saved') wired.close();
  });
  return (
    <Panel title="Wired" frame="wired" onClose={wired.close}>
      <div class={styles['box']}>
        <WiredHeading category={box.category} title={description.title} />
        <div class={styles['scroll']}>
          <fieldset class={styles['fields']} disabled={!canChange()}>
            <For each={description.fields}>{(Field) => <Field form={form} />}</For>
            <PickFields form={form} description={description} canChange={canChange()} />
            <CategoryFields form={form} description={description} />
          </fieldset>
        </div>
        <WiredRefusalText reply={reply()} />
        <Show when={canChange()} fallback={<p class={styles['hint']}>You can look at this box but not change it.</p>}>
          <LinkButton onPress={() => form.change(box.usualSettings)}>Usual settings</LinkButton>
          <div class={styles['buttons']}>
            <PushButton onPress={() => props.controls.save(box, form.settings())}>Ready</PushButton>
            <PushButton onPress={wired.close}>Cancel</PushButton>
          </div>
        </Show>
      </div>
    </Panel>
  );
};
