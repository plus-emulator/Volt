const LARGEST_DEFLATE_RATIO = 1032;

export const inflate = async (stored: Uint8Array<ArrayBuffer>, length: number): Promise<Uint8Array<ArrayBuffer>> => {
  if (length > stored.length * LARGEST_DEFLATE_RATIO) throw new Error('The bundle promises more than it can hold');
  const source = new ReadableStream<Uint8Array<ArrayBuffer>>({
    start: (controller) => {
      controller.enqueue(stored);
      controller.close();
    },
  });
  const content = new Uint8Array(length);
  let filledLength = 0;
  const collector = new WritableStream<Uint8Array>({
    write(part) {
      content.set(part, filledLength);
      filledLength += part.length;
    },
  });
  await source.pipeThrough(new DecompressionStream('deflate')).pipeTo(collector);
  if (filledLength !== length) throw new Error('The bundle is shorter than it promises');
  return content;
};
