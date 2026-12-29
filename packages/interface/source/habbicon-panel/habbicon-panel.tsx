import { createMemo, createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { Panel } from '../panel/panel.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import { HabbiconSetPage } from './habbicon-set-page.tsx';

interface HabbiconPanelProps {
  readonly controls: HabbiconControls;
  readonly onClose: () => void;
}

const describeSet = (code: string): string => code.charAt(0).toUpperCase() + code.slice(1);

export const HabbiconPanel = (props: HabbiconPanelProps) => {
  const { commands, habbicons, loadTitles } = props.controls;
  const [chosenSetId, setChosenSetId] = createSignal<number>();
  const sets = followSource(habbicons, (source) => source.sets ?? []);
  const titles = createMemo(loadTitles);
  const shownSet = () => sets().find(({ id }) => id === chosenSetId()) ?? sets()[0];
  onSettled(commands.request);
  return (
    <Panel title="Habbicons" onClose={props.onClose}>
      <PanelBody>
        <Show when={shownSet()} fallback="Loading the habbicons…">
          {(set) => (
            <>
              <SelectField
                title="Set"
                options={sets().map(({ code, id }) => ({ value: id, title: titles().get(code) ?? describeSet(code) }))}
                value={set().id}
                onChange={setChosenSetId}
              />
              <Show when={set().id} keyed>
                <HabbiconSetPage set={set()} titles={titles()} controls={props.controls} />
              </Show>
            </>
          )}
        </Show>
      </PanelBody>
    </Panel>
  );
};
