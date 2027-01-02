import type { HotelTextTable } from '../replaced-texts.ts';
import type { LinkNetwork, LinkOperation, WiredLink, WiredLinks } from '@volt/world';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { loadPanelArt } from '../panel-art.ts';
import { WiredTextProvider } from '../wired-texts.tsx';
import type { WiredLinkControls } from '../wired-room-controls.ts';
import { ConnectionsWindow } from './connections-window.tsx';
import { NetworksWindow } from './networks-window.tsx';

interface LinkPanelProps {
  readonly link: WiredLink;
  readonly links: WiredLinks;
  readonly controls: WiredLinkControls;
  readonly loadTexts: () => Promise<HotelTextTable>;
  readonly onVisit: (roomId: number) => void;
}

const EVERY_OPERATION: ReadonlySet<LinkOperation> = new Set([
  'choose',
  'create',
  'delete',
  'listConnections',
  'rename',
]);
const OWN_OPERATIONS: ReadonlySet<LinkOperation> = new Set(['choose', 'create']);
const CONNECTION_OPERATIONS: ReadonlySet<LinkOperation> = new Set(['delete', 'listConnections', 'rename']);

export const LinkPanel = (props: LinkPanelProps) => {
  loadPanelArt('wired');
  const furnitureId = createMemo(() => props.link.furnitureId);
  const [openId, setOpenId] = createSignal<string | undefined>(() => {
    furnitureId();
    return undefined;
  });
  const network = () => props.link.networks.find(({ id }) => id === openId());
  const listed = followSource(props.links, (links) => links.listed);
  const connections = () => (listed()?.networkId === openId() ? listed()?.connections : undefined);
  createEffect(furnitureId, (id) => props.controls.request(id));
  const manage = ({ id }: LinkNetwork): void => {
    setOpenId(id);
    props.controls.requestConnections(props.link.furnitureId, id);
  };
  return (
    <WiredTextProvider load={props.loadTexts}>
      <NetworksWindow
        link={props.link}
        controls={props.controls}
        shownOperations={network() ? OWN_OPERATIONS : EVERY_OPERATION}
        onManage={manage}
        onClose={props.controls.close}
      />
      <Show when={network()?.id} keyed>
        <Show when={network()}>
          {(shown) => (
            <ConnectionsWindow
              link={props.link}
              network={shown()}
              connections={connections()}
              shownOperations={CONNECTION_OPERATIONS}
              controls={props.controls}
              onVisit={props.onVisit}
              onClose={() => setOpenId(undefined)}
            />
          )}
        </Show>
      </Show>
    </WiredTextProvider>
  );
};
