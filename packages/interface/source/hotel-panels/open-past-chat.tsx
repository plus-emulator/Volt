import { createMemo, lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import type { PastChatTrayProps } from '../past-chat-tray/past-chat-tray.tsx';

const PastChatTray = lazy(() => import('../past-chat-tray/past-chat-tray.tsx'), { export: 'PastChatTray' });

export const OpenPastChat = (props: PastChatTrayProps) => {
  const hasOpened = createMemo<boolean>((wasOpened) => wasOpened === true || props.openPanels.has('past-chat'));
  return (
    <LoadedPanel when={hasOpened()}>
      <PastChatTray {...props} />
    </LoadedPanel>
  );
};
