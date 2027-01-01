import { isId } from '../is-id.ts';
import type { LinkReaders, LinkSources, LinkTarget } from './link-target.ts';

type StaffWindow = 'player' | 'playerChat' | 'room' | 'roomChat';

const STAFF_WINDOWS: ReadonlyMap<string, StaffWindow> = new Map<string, StaffWindow>([
  ['room-info', 'room'],
  ['room-chatlog', 'roomChat'],
  ['user-info', 'player'],
  ['user-chatlog', 'playerChat'],
]);
const WINDOW_ACTION = /^(open|toggle|close)-([a-z-]+)$/;

export const createStaffLinks = ({ player, staff }: LinkSources): LinkReaders => {
  const { inspectPlayer, inspectRoom, openPlayerChat, openRoomChat } = staff.commands;
  const openers: Readonly<Record<StaffWindow, (id: number) => void>> = {
    player: inspectPlayer,
    playerChat: openPlayerChat,
    room: inspectRoom,
    roomChat: openRoomChat,
  };
  const readWindow = (action: string, id: string): LinkTarget | undefined => {
    const [, verb, name = ''] = WINDOW_ACTION.exec(action) ?? [];
    const kind = STAFF_WINDOWS.get(name);
    if (!kind || !isId(id)) return undefined;
    const wanted = Number(id);
    return () => {
      const isShown = staff.windows
        .shown()
        .some((shown) => 'id' in shown && shown.kind === kind && shown.id === wanted);
      if (isShown && verb !== 'open') staff.windows.closeWindow(kind, wanted);
      else if (verb !== 'close') {
        staff.windows.open({ kind, id: wanted });
        openers[kind](wanted);
      }
    };
  };
  const toggleDesk = (): void =>
    staff.windows.shown().length === 0 ? staff.windows.open({ kind: 'start' }) : staff.windows.close();
  const showDesk = (): void => {
    if (staff.windows.shown().length === 0) staff.windows.open({ kind: 'start' });
  };
  const deskActions: ReadonlyMap<string, LinkTarget> = new Map([
    ['show', showDesk],
    ['hide', staff.windows.close],
    ['toggle', toggleDesk],
  ]);
  return {
    'mod-tools': ([action = '', id = '']) => {
      if (!player.permissions.has('moderation.tool')) return undefined;
      return deskActions.get(action) ?? readWindow(action, id);
    },
  };
};
