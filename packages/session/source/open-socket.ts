import { signIn } from './sign-in.ts';

export interface EarlySocket {
  readonly socket: WebSocket;
  readonly takeChunks: () => readonly ArrayBuffer[];
}

export const openSocket = (url: string, ticket: string): EarlySocket => {
  const socket = new WebSocket(url);
  socket.binaryType = 'arraybuffer';
  const chunks: ArrayBuffer[] = [];
  const keepChunk = ({ data: chunk }: MessageEvent<ArrayBuffer>): void => {
    chunks.push(chunk);
  };
  socket.addEventListener('message', keepChunk);
  socket.addEventListener('open', () => signIn(ticket, (packet) => socket.send(packet)));
  return {
    socket,
    takeChunks: () => {
      socket.removeEventListener('message', keepChunk);
      return chunks.splice(0);
    },
  };
};
