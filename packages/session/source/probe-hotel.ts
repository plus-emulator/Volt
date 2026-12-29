const LONGEST_PROBE_MILLISECONDS = 10_000;

export const probeHotel = (url: string): Promise<boolean> =>
  new Promise((resolve) => {
    const socket = new WebSocket(url);
    const finish = (isReachable: boolean): void => {
      clearTimeout(timer);
      resolve(isReachable);
      socket.close();
    };
    const timer = setTimeout(() => finish(false), LONGEST_PROBE_MILLISECONDS);
    socket.addEventListener('open', () => finish(true));
    socket.addEventListener('close', () => finish(false));
  });
