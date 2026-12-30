import type { LinkNetwork, WiredLink, WiredLinks } from '@volt/world';
import { createEffect, createMemo, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { LinkControls } from '../wired-room-controls.ts';
import { describeLinkAnswer } from './describe-link-answer.ts';
import styles from './link-panel.module.css';
import { NetworkList } from './network-list.tsx';
import { NetworkPage } from './network-page.tsx';

interface LinkPanelProps {
  readonly link: WiredLink;
  readonly links: WiredLinks;
  readonly controls: LinkControls;
  readonly onVisit: (roomId: number) => void;
}

const LINK_RULES: WindowRules = {
  size: [620, 467],
  place: 'center',
  margins: [33, 0, 0],
  resize: { height: [380, 800] },
};

export const LinkPanel = (props: LinkPanelProps) => {
  const openNetwork = followSource(props.links, (links) => links.openNetwork);
  const network = () => props.link.networks.find(({ id }) => id === openNetwork()?.id);
  const furnitureId = createMemo(() => props.link.furnitureId);
  createEffect(furnitureId, (id) => props.controls.request(id));

  const manage = ({ id }: LinkNetwork): void => {
    props.links.showNetwork(id);
    props.controls.requestConnections(props.link.furnitureId, id);
  };

  return (
    <Panel title="Wired link" rules={LINK_RULES} onClose={props.links.close}>
      <div class={styles['page']}>
        <Show when={network()} fallback={<NetworkList link={props.link} controls={props.controls} onManage={manage} />}>
          {(shown) => (
            <NetworkPage
              network={shown()}
              connections={openNetwork()?.connections}
              onRename={(name) => props.controls.renameNetwork(props.link.furnitureId, shown().id, name)}
              onDelete={() => props.controls.deleteNetwork(props.link.furnitureId, shown().id)}
              onVisit={props.onVisit}
              onBack={props.links.closeNetwork}
            />
          )}
        </Show>
        <output class={styles['answer']}>{describeLinkAnswer(props.link.answer)}</output>
      </div>
    </Panel>
  );
};
