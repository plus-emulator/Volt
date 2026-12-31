import type { WiredFault } from '@volt/world';
import { useWiredTexts } from '../wired-texts.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import { describeElapsedTime } from './describe-elapsed-time.ts';
import { writeDateTime } from './write-date-time.ts';

interface FaultTableProps {
  readonly faults: readonly WiredFault[];
  readonly onOpen: (fault: WiredFault) => void;
}

interface FaultRow {
  readonly id: string;
  readonly fault: WiredFault;
}

export const FaultTable = (props: FaultTableProps) => {
  const text = useWiredTexts();
  const columns: readonly WiredColumn<FaultRow>[] = [
    {
      title: text('wiredmenu.monitor.column.type'),
      share: 0.33,
      read: ({ fault }) => ({
        text: fault.name,
        onOpen: () => props.onOpen(fault),
      }),
    },
    {
      title: text('wiredmenu.monitor.column.category'),
      share: 0.22,
      read: ({ fault }) => ({ text: fault.isWarning ? 'WARNING' : 'ERROR' }),
    },
    {
      title: text('wiredmenu.monitor.column.occurrences'),
      share: 0.15,
      read: ({ fault }) => ({ text: String(fault.count) }),
    },
    {
      title: text('wiredmenu.monitor.column.latest'),
      share: 0.3,
      read: ({ fault: { happenedAt } }) =>
        happenedAt === undefined
          ? { text: '/' }
          : { text: describeElapsedTime(text, Date.now() - happenedAt), hint: writeDateTime(happenedAt) },
    },
  ];
  return (
    <WiredTable
      label={text('wiredmenu.monitor.log')}
      columns={columns}
      rows={props.faults.map((fault) => ({ id: fault.name, fault }))}
    />
  );
};
