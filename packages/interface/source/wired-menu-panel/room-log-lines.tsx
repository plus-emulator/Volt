import type { RoomLogLine } from '@volt/world';
import { useWiredTexts } from '../wired-texts.tsx';
import type { WiredCell } from '../wired-table/wired-table-cell.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import { nameKnown } from '../name-known.ts';
import { LEVELS, ORIGINS } from './room-log-filters.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';

const LEVEL_COLORS = ['#0011ff', '#b36800', '#db2800', '#9b01c6'];

export const RoomLogLines = (props: { readonly lines: readonly RoomLogLine[] }) => {
  const text = useWiredTexts();
  const createColumn = (
    name: 'timestamp' | 'source' | 'level' | 'message',
    share: number,
    read: (line: RoomLogLine) => WiredCell,
  ): WiredColumn<RoomLogLine> => ({
    title: text(`wiredmenu.logs_overview.col.${name}`),
    share,
    read: (line) => ({ ...read(line), color: LEVEL_COLORS[line.level] ?? 'inherit' }),
  });
  const columns = (): readonly WiredColumn<RoomLogLine>[] => [
    createColumn('timestamp', 0.2, ({ writtenAtText }) => ({ text: writtenAtText, copiedText: writtenAtText })),
    createColumn('source', 0.08, ({ origin }) => ({
      text: nameKnown(ORIGINS, origin, (known) => text(`wiredmenu.logs_overview.log_source.${known}`)),
    })),
    createColumn('level', 0.08, ({ level }) => ({
      text: nameKnown(LEVELS, level, (known) => text(`wiredmenu.logs_overview.log_level.${known}`)),
    })),
    createColumn('message', 0.64, (line) => ({ text: line.text, copiedText: line.text })),
  ];
  return <WiredTable label={text('wiredmenu.logs_overview.title')} columns={columns()} rows={props.lines} />;
};
