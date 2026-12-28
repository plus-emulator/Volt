import type { Expression } from '@volt/world';
import { For } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './action-panel.module.css';

interface ActionPanelProps {
  readonly avatar: AvatarControls;
  readonly onClose: () => void;
}

const EXPRESSIONS: readonly { readonly name: Expression['name']; readonly title: string }[] = [
  { name: 'wave', title: 'Wave' },
  { name: 'kiss', title: 'Blow a kiss' },
  { name: 'laugh', title: 'Laugh' },
];
const DANCES = ['Dance', 'Pogo Mogo', 'Duck Funk', 'The Rollie'];
const SYMBOL_SIGNS = ['Heart', 'Skull', 'Exclamation', 'Football', 'Smile', 'Red card', 'Yellow card'];
const HIGHEST_NUMBER_SIGN = 10;
const SIGNS = [...Array.from({ length: HIGHEST_NUMBER_SIGN + 1 }, (_sign, score) => String(score)), ...SYMBOL_SIGNS];

export const ActionPanel = (props: ActionPanelProps) => (
  <Panel title="Actions" onClose={props.onClose}>
    <div class={styles['actions']}>
      <div class={styles['group']}>
        <For each={EXPRESSIONS}>
          {({ name, title }) => (
            <PushButton onPress={() => props.avatar.express({ name, signNumber: undefined })}>{title}</PushButton>
          )}
        </For>
        <PushButton onPress={() => props.avatar.changePosture(true)}>Sit</PushButton>
        <PushButton onPress={() => props.avatar.changePosture(false)}>Stand</PushButton>
        <PushButton onPress={() => props.avatar.dropCarriedItem()}>Drop item</PushButton>
      </div>
      <h3 class={styles['title']}>Dances</h3>
      <div class={styles['group']}>
        <For each={DANCES}>
          {(title, position) => <PushButton onPress={() => props.avatar.dance(position() + 1)}>{title}</PushButton>}
        </For>
        <PushButton onPress={() => props.avatar.dance(0)}>Stop dancing</PushButton>
      </div>
      <h3 class={styles['title']}>Signs</h3>
      <div class={styles['group']}>
        <For each={SIGNS}>
          {(title, signNumber) => (
            <PushButton onPress={() => props.avatar.express({ name: 'sign', signNumber: signNumber() })}>
              {title}
            </PushButton>
          )}
        </For>
      </div>
    </div>
  </Panel>
);
