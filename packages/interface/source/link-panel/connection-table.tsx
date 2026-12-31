import type { LinkConnection } from '@volt/world';
import { createMemo } from 'solid-js';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import { useWiredTexts } from '../wired-texts.tsx';

interface ConnectionTableProps {
  readonly connections: readonly LinkConnection[];
  readonly onVisit: (roomId: number) => void;
}

export const ConnectionTable = (props: ConnectionTableProps) => {
  const text = useWiredTexts();
  const rows = createMemo(() => props.connections.map((connection) => ({ ...connection, id: connection.furnitureId })));
  const columns = (): readonly WiredColumn<LinkConnection>[] => [
    {
      title: text('wiredlink.column.room'),
      share: 0.28,
      alignment: 'start',
      read: ({ roomName }) => ({ text: roomName, copiedText: roomName }),
    },
    { title: text('wiredlink.column.room_id'), share: 0.2, read: ({ roomId }) => ({ text: String(roomId) }) },
    { title: text('wiredlink.column.furni'), share: 0.2, read: ({ furnitureId }) => ({ text: String(furnitureId) }) },
    {
      title: text('wiredlink.column.receive_local'),
      share: 0.2,
      read: ({ isHearingOwnRoom }) => ({ text: text(`wiredlink.receive_local.${isHearingOwnRoom ? 'yes' : 'no'}`) }),
    },
    {
      title: '',
      share: 0.12,
      read: ({ roomId }) => ({ text: text('wiredlink.visit_room'), onOpen: () => props.onVisit(roomId) }),
    },
  ];
  return <WiredTable label={text('wiredlink.details')} columns={columns()} rows={rows()} emptyText="" />;
};
