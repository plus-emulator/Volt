import { encodeRequestEcho } from '@volt/protocol';
import type { EarlySocket } from './open-socket.ts';
import { probeHotel } from './probe-hotel.ts';
import type { SocketEnding } from './session-ending.ts';
import { watchSilence } from './watch-silence.ts';

interface SocketListeners {
  readonly isEndingKnown: () => boolean;
  readonly onMessage: (chunk: ArrayBuffer) => void;
  readonly onEnd: (ending: SocketEnding) => void;
}

export const followSocket = (
  { socket, takeChunks }: EarlySocket,
  { isEndingKnown, onEnd, onMessage }: SocketListeners,
): void => {
  const stopFollowing = (): void => {
    watch.stop();
    socket.removeEventListener('close', close);
  };
  const close = (): void => {
    stopFollowing();
    if (isEndingKnown()) onEnd('ended');
    else void probeHotel(socket.url).then((isReachable) => onEnd(isReachable ? 'ended' : 'unreachable'));
  };
  const watch = watchSilence({
    onSilence: () => socket.send(encodeRequestEcho({ number: 0 })),
    onDeath: () => {
      stopFollowing();
      socket.close();
      onEnd('silent');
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
