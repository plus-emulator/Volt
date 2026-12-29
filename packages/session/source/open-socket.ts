export const openSocket = (url: string): WebSocket => {
  const socket = new WebSocket(url);
  socket.binaryType = 'arraybuffer';
  return socket;
};
