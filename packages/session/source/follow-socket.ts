import { encodeRequestEcho } from '@volt/protocol';
import { watchSilence } from './watch-silence.ts';

interface SocketListeners {
  readonly onOpen: () => void;
  readonly onMessage: (chunk: ArrayBuffer) => void;
  readonly onClose: () => void;
}

export const followSocket = (socket: WebSocket, { onClose, onMessage, onOpen }: SocketListeners): void => {
  const open = (): void => {
    const watch = watchSilence({
      onSilence: () => socket.send(encodeRequestEcho({ number: 0 })),
      onDeath: () => {
        watch.stop();
        socket.close();
        onClose();
      },
    });
    socket.addEventListener('message', watch.hear);
    socket.addEventListener('close', watch.stop);
    onOpen();
  };
  socket.addEventListener('message', ({ data: chunk }: MessageEvent<ArrayBuffer>) => onMessage(chunk));
  socket.addEventListener('close', onClose);
  if (socket.readyState === WebSocket.CONNECTING) socket.addEventListener('open', open);
  else if (socket.readyState === WebSocket.OPEN) open();
  else onClose();
};
