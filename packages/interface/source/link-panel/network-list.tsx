import { type LinkNetwork, NO_NETWORK, type WiredLink } from '@volt/world';
import { For } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { Well } from '../well/well.tsx';
import type { LinkControls } from '../wired-room-controls.ts';
import styles from './link-panel.module.css';
import { NetworkRow } from './network-row.tsx';
import { NewNetworkField } from './new-network-field.tsx';

interface NetworkListProps {
  readonly link: WiredLink;
  readonly controls: LinkControls;
  readonly onManage: (network: LinkNetwork) => void;
}

const compareNetworks = (first: LinkNetwork, second: LinkNetwork): number =>
  Number(second.isUsedInRoom) - Number(first.isUsedInRoom) || first.name.localeCompare(second.name);

export const NetworkList = (props: NetworkListProps) => {
  const chosen = () => props.link.networks.find(({ id }) => id === props.link.networkId);
  const choose = (change: Partial<Pick<WiredLink, 'isHearingOwnRoom' | 'networkId'>>): void =>
    props.controls.choose({ ...props.link, ...change });
  return (
    <>
      <div class={styles['row']}>
        <strong class={styles['name']}>{chosen() ? `Connected to ${chosen()?.name}` : 'Not connected'}</strong>
        <PushButton isDisabled={!chosen()} onPress={() => choose({ networkId: NO_NETWORK })}>
          Disconnect
        </PushButton>
      </div>
      <Well>
        <ul class={styles['list']}>
          <For
            each={props.link.networks.toSorted(compareNetworks)}
            keyed={({ id }) => id}
            fallback={<li>You have no networks yet.</li>}
          >
            {(network) => (
              <NetworkRow
                network={network()}
                isChosen={network().id === props.link.networkId}
                onConnect={() => choose({ networkId: network().id })}
                onManage={() => props.onManage(network())}
              />
            )}
          </For>
        </ul>
      </Well>
      <NewNetworkField
        answer={props.link.answer}
        onCreate={(name) => props.controls.createNetwork(props.link.furnitureId, name)}
      />
      <CheckField
        title="Receive messages sent by this room"
        isChecked={props.link.isHearingOwnRoom}
        onChange={(isHearingOwnRoom) => choose({ isHearingOwnRoom })}
      />
    </>
  );
};
