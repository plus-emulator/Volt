import type { LinkNetwork } from '@volt/world';
import { createMemo } from 'solid-js';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import { useWiredTexts } from '../wired-texts.tsx';

interface NetworkTableProps {
  readonly networks: readonly LinkNetwork[];
  readonly chosenId: string;
  readonly onChoose: (network: LinkNetwork) => void;
  readonly onManage: (network: LinkNetwork) => void;
}

const CONNECTED_COLOR = '#287346';
const USED_COLOR = '#555555';

const compareNetworks = (first: LinkNetwork, second: LinkNetwork): number =>
  Number(second.isUsedInRoom) - Number(first.isUsedInRoom) || first.name.localeCompare(second.name);

export const NetworkTable = (props: NetworkTableProps) => {
  const text = useWiredTexts();
  const networks = createMemo(() => props.networks.toSorted(compareNetworks));
  const readStatus = (network: LinkNetwork) => {
    if (network.id === props.chosenId) return { text: text('wiredlink.status.connected'), color: CONNECTED_COLOR };
    return network.isUsedInRoom
      ? { text: text('wiredlink.status.linked_in_room'), color: USED_COLOR }
      : { text: text('wiredlink.status.connect'), onOpen: () => props.onChoose(network) };
  };
  const columns = (): readonly WiredColumn<LinkNetwork>[] => [
    {
      title: text('wiredlink.column.name'),
      share: 0.44,
      alignment: 'start',
      read: ({ name }) => ({ text: name }),
    },
    {
      title: text('wiredlink.column.count'),
      share: 0.22,
      read: ({ connectionCount }) => ({ text: String(connectionCount) }),
    },
    { title: text('wiredlink.column.status'), share: 0.21, read: readStatus },
    {
      title: '',
      share: 0.13,
      read: (network) => ({ text: text('wiredlink.manage'), onOpen: () => props.onManage(network) }),
    },
  ];
  return <WiredTable label={text('wiredlink.networks.title')} columns={columns()} rows={networks()} emptyText="" />;
};
