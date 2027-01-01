import type { Holding, HoldingOwner, WiredVariable } from '@volt/world';
import { createMemo } from 'solid-js';
import { useWiredTexts } from '../wired-texts.tsx';
import type { WiredColumn } from '../wired-table/wired-table-row.tsx';
import { WiredTable } from '../wired-table/wired-table.tsx';
import { nameKnown } from '../name-known.ts';
import { HOLDER_TYPES, PLAYER_TYPE } from './holder-types.ts';
import { readValueCell } from './read-variable.ts';

interface HoldingRowsProps {
  readonly variable: WiredVariable | undefined;
  readonly holdings: readonly Holding[];
  readonly onManage: (owner: HoldingOwner) => void;
  readonly onOpenProfile: (accountId: number) => void;
}

interface HoldingRow {
  readonly id: string;
  readonly holding: Holding;
}

const KNOWN_TYPES = HOLDER_TYPES.map(({ type }) => type);

export const HoldingRows = (props: HoldingRowsProps) => {
  const text = useWiredTexts();
  const rows = createMemo(() =>
    props.holdings.map((holding) => ({ id: `${holding.holderType}-${holding.accountId}`, holding })),
  );
  const readName = ({ accountId, holderType, name }: Holding) => ({
    text: name,
    copiedText: name,
    ...(holderType === PLAYER_TYPE && { onOpen: () => props.onOpenProfile(accountId) }),
  });
  const columns = (): readonly WiredColumn<HoldingRow>[] => [
    {
      title: text('wiredmenu.variable_management.col.usertype'),
      share: 0.1,
      read: ({ holding: { holderType } }) => ({
        text: nameKnown(KNOWN_TYPES, holderType, (known) => text(`wiredfurni.params.usertype.${known}`)),
      }),
    },
    { title: text('wiredmenu.variable_management.col.name'), share: 0.18, read: ({ holding }) => readName(holding) },
    {
      title: text('wiredmenu.variable_management.col.creation_time'),
      share: 0.21,
      read: ({ holding: { createdAtText } }) => ({ text: createdAtText, copiedText: createdAtText }),
    },
    {
      title: text('wiredmenu.variable_management.col.last_update_time'),
      share: 0.21,
      read: ({ holding: { changedAtText } }) => ({ text: changedAtText, copiedText: changedAtText }),
    },
    {
      title: text('wiredmenu.variable_management.col.value'),
      share: 0.18,
      read: ({ holding: { value } }) =>
        props.variable ? readValueCell({ value, variable: props.variable }, text) : { text: '' },
    },
    {
      title: text('wiredmenu.variable_management.col.manage'),
      share: 0.12,
      read: ({ holding }) => ({
        text: text('wiredmenu.variable_management.manage'),
        onOpen: () => props.onManage(holding),
      }),
    },
  ];
  return <WiredTable label={text('wiredmenu.variable_management.title')} columns={columns()} rows={rows()} />;
};
