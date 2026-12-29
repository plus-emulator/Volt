import { onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { GroupEditor } from './group-editor.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';

export const ManagePage = (props: GroupPanelProps) => {
  const management = followSource(props.controls.openGroup, (openGroup) => openGroup.management);
  onSettled(() => props.controls.commands.requestManagement(props.details.id));
  return (
    <Show when={management()} fallback={<p class={styles['text']}>Loading the settings…</p>}>
      {(shown) => <GroupEditor management={shown()} controls={props.controls} />}
    </Show>
  );
};
