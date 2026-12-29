import { encodeRequestEcho } from '@volt/protocol';
import type { EarlySocket } from './open-socket.ts';
import { watchSilence } from './watch-silence.ts';

interface SocketListeners {
  readonly onMessage: (chunk: ArrayBuffer) => void;
  readonly onClose: () => void;
}

export const followSocket = ({ socket, takeChunks }: EarlySocket, { onClose, onMessage }: SocketListeners): void => {
  const close = (): void => {
    watch.stop();
    onClose();
  };
  const watch = watchSilence({
    onSilence: () => socket.send(encodeRequestEcho({ number: 0 })),
    onDeath: () => {
      socket.close();
      close();
    },
  });
  queueMicrotask(() => {
    for (const chunk of takeChunks()) onMessage(chunk);
    socket.addEventListener('message', ({ data: chunk }: MessageEvent<ArrayBuffer>) => {
      watch.hear();
      onMessage(chunk);
    });
    if (socket.readyState === WebSocket.CLOSED) close();
    else socket.addEventListener('close', close);
  });
};
