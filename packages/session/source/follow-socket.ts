interface SocketListeners {
  readonly onOpen: () => void;
  readonly onMessage: (chunk: ArrayBuffer) => void;
  readonly onClose: () => void;
}

export const followSocket = (socket: WebSocket, { onClose, onMessage, onOpen }: SocketListeners): void => {
  socket.addEventListener('message', ({ data: chunk }: MessageEvent<ArrayBuffer>) => onMessage(chunk));
  socket.addEventListener('close', onClose);
  if (socket.readyState === WebSocket.CONNECTING) socket.addEventListener('open', onOpen);
  else if (socket.readyState === WebSocket.OPEN) onOpen();
  else onClose();
};
