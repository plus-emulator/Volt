import type { StaffPage } from '@volt/world';
import type { LinkReaders, LinkSources, LinkTarget } from './link-target.ts';

type StaffWindow = Extract<StaffPage['kind'], 'player' | 'playerChat' | 'room' | 'roomChat'>;

const STAFF_WINDOWS: ReadonlyMap<string, StaffWindow> = new Map<string, StaffWindow>([
  ['room-info', 'room'],
  ['room-chatlog', 'roomChat'],
  ['user-info', 'player'],
  ['user-chatlog', 'playerChat'],
]);
const WINDOW_ACTION = /^(open|toggle|close)-([a-z-]+)$/;
const RECORD_ID = /^[1-9]\d{0,9}$/;

export const createStaffLinks = ({ player, session, staffDesk }: LinkSources): LinkReaders => {
  const { inspectPlayer, inspectRoom, openPlayerChat, openRoomChat } = session.staff;
  const openers: Readonly<Record<StaffWindow, (id: number) => void>> = {
    player: inspectPlayer,
    playerChat: openPlayerChat,
    room: inspectRoom,
    roomChat: openRoomChat,
  };
  const isShown = (kind: StaffWindow, id: number): boolean => {
    const page = staffDesk.page;
    return page !== undefined && page.kind === kind && 'id' in page && page.id === id;
  };
  const readWindow = (action: string, id: string): LinkTarget | undefined => {
    const [, verb, name = ''] = WINDOW_ACTION.exec(action) ?? [];
    const kind = STAFF_WINDOWS.get(name);
    if (!kind || !RECORD_ID.test(id)) return undefined;
    const wanted = Number(id);
    return () => {
      if (isShown(kind, wanted)) {
        if (verb !== 'open') staffDesk.goBack();
      } else if (verb !== 'close') openers[kind](wanted);
    };
  };
  const toggleDesk = (): void =>
    staffDesk.page === undefined ? staffDesk.open({ kind: 'reports' }) : staffDesk.close();
  const showDesk = (): void => {
    if (staffDesk.page === undefined) staffDesk.open({ kind: 'reports' });
  };
  const deskActions: ReadonlyMap<string, LinkTarget> = new Map([
    ['show', showDesk],
    ['hide', staffDesk.close],
    ['toggle', toggleDesk],
  ]);
  return {
    'mod-tools': ([action = '', id = '']) => {
      if (!player.permissions.has('moderation.tool')) return undefined;
      return deskActions.get(action) ?? readWindow(action, id);
    },
  };
};
