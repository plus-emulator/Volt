import type { LinkConnection, LinkNetwork, LinkOperation, WiredLink } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { WiredLinkControls } from '../wired-room-controls.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import { ConnectionTable } from './connection-table.tsx';
import { describeLinkProblem } from './describe-link-problem.ts';
import styles from './link-panel.module.css';
import { NetworkName } from './network-name.tsx';

interface ConnectionsWindowProps {
  readonly link: WiredLink;
  readonly network: LinkNetwork;
  readonly connections: readonly LinkConnection[] | undefined;
  readonly shownOperations: ReadonlySet<LinkOperation>;
  readonly controls: WiredLinkControls;
  readonly onVisit: (roomId: number) => void;
  readonly onClose: () => void;
}

const CONNECTIONS_RULES: WindowRules = {
  size: [660, 328],
  place: 'center',
  margins: [33, 0, 0],
  resize: { height: [270, 700] },
};

export const ConnectionsWindow = (props: ConnectionsWindowProps) => {
  const text = useWiredTexts();
  const savedName = createMemo(() => props.network.name);
  const [name, setName] = createSignal(() => savedName());
  const [isAsking, setIsAsking] = createSignal(false);
  const problem = () => describeLinkProblem(props.link, props.shownOperations, text);
  const status = () => problem() || (props.connections ? '' : text('wiredlink.loading.connections'));
  return (
    <Panel
      title={text('wiredlink.connections.title', { name: savedName() })}
      rules={CONNECTIONS_RULES}
      onClose={props.onClose}
    >
      <div class={styles['window']} data-kind="connections">
        <div class={styles['table']} data-kind="connections">
          <ConnectionTable connections={props.connections ?? []} onVisit={props.onVisit} />
        </div>
        <div class={styles['renaming']}>
          <NetworkName
            title={text('wiredlink.column.name')}
            buttonTitle={text('wiredlink.rename')}
            name={name()}
            onInput={setName}
            onSave={() => props.controls.renameNetwork(props.link.furnitureId, props.network.id, name())}
          />
          <div class={styles['deletion']}>
            <LinkButton onPress={() => setIsAsking(true)}>{text('wiredlink.delete')}</LinkButton>
          </div>
        </div>
        <output class={styles['status']} data-waiting={problem() ? undefined : ''}>
          {status()}
        </output>
      </div>
      <Show when={isAsking()}>
        <ConfirmationCard
          question={text('wiredlink.delete.title')}
          consequence={text('wiredlink.delete.confirm')}
          confirmTitle={text('generic.ok')}
          onConfirm={() => props.controls.deleteNetwork(props.link.furnitureId, props.network.id)}
          onClose={() => setIsAsking(false)}
        />
      </Show>
    </Panel>
  );
};
