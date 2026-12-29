import type { LinkNetwork } from '@volt/world';
import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './link-panel.module.css';

interface NetworkRowProps {
  readonly network: LinkNetwork;
  readonly isChosen: boolean;
  readonly onConnect: () => void;
  readonly onManage: () => void;
}

const countConnections = (count: number): string => (count === 1 ? '1 link' : `${count} links`);

export const NetworkRow = (props: NetworkRowProps) => (
  <li class={styles['row']}>
    <span class={styles['name']} title={props.network.name}>
      {props.network.name}
    </span>
    <span>{countConnections(props.network.connectionCount)}</span>
    <Show
      when={!props.isChosen && !props.network.isUsedInRoom}
      fallback={<span>{props.isChosen ? 'Connected' : 'Used in this room'}</span>}
    >
      <PushButton onPress={props.onConnect}>Connect</PushButton>
    </Show>
    <PushButton onPress={props.onManage}>Manage</PushButton>
  </li>
);
